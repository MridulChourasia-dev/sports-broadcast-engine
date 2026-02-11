import httpx
from sqlalchemy.orm import Session
from app.services.services import ScoreService, MatchService
from app.schemas.schemas import ScoreUpdate, MatchStatus
from app.websocket.manager import manager
from app.core.config import settings
import logging
import re

logger = logging.getLogger(__name__)

class CricketDataService:
    # New API URL provided by the user
    BASE_URL = "https://api.cricapi.com/v1/cricScore"
    
    @classmethod
    async def sync_match_score(cls, db: Session, match_id: int):
        """Fetch live score for a match from cricapi.com and update local DB + broadcast"""
        match = MatchService.get_match(db, match_id)
        if not match or not match.external_id:
            return
        
        if match.status != MatchStatus.LIVE:
            return

        api_key = settings.CRICKET_API_KEY
        if not api_key:
            logger.error("CRICKET_API_KEY not set")
            return

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                # The cricScore endpoint returns a list of all matches
                url = f"{cls.BASE_URL}?apikey={api_key}"
                response = await client.get(url)
                response.raise_for_status()
                data = response.json()
                
                if data.get("status") != "success":
                    logger.error(f"CricAPI Error: {data.get('reason', 'Unknown error')}")
                    return
                
                matches_list = data.get("data", [])
                # Find our match in the list
                match_data = next((m for m in matches_list if m.get("id") == match.external_id), None)
                
                if not match_data:
                    logger.warning(f"Match {match.external_id} not found in CricAPI response")
                    return

                # Parse score data from t1s/t2s strings
                # Format is usually: "124/8 (20)" or "150/2 (18.4)"
                # We need to decide which team is batting. 
                # Usually we can take the one that has a score or is currently active.
                
                # Update detailed status first
                detailed_status = match_data.get("status")
                if detailed_status and detailed_status != match.detailed_status:
                    match.detailed_status = detailed_status
                    db.commit()

                # Score Parsing Logic
                s1 = match_data.get("t1s", "")
                s2 = match_data.get("t2s", "")

                runs, wickets, overs = 0, 0, "0.0"
                target_runs = None

                # Helper to parse any score string
                def parse_str(s):
                   if not s: return 0, 0, "0.0"
                   return cls._parse_score_string(s)

                r1, w1, o1 = parse_str(s1)
                r2, w2, o2 = parse_str(s2)
                
                # Logic to decide current batting team
                if s1 and s2:
                    # Heuristic: Check overs float safely
                    try:
                        o1_val = float(o1)
                    except: o1_val = 0.0
                    try:
                        o2_val = float(o2)
                    except: o2_val = 0.0

                    is_t1_finished = o1_val >= 20.0 or w1 == 10
                    is_t2_finished = o2_val >= 20.0 or w2 == 10
                    
                    if is_t1_finished and not is_t2_finished:
                        runs, wickets, overs = r2, w2, o2
                        target_runs = r1 + 1
                    elif is_t2_finished and not is_t1_finished:
                        runs, wickets, overs = r1, w1, o1
                        target_runs = r2 + 1
                    else:
                        # Default to T2 if ambiguous
                        runs, wickets, overs = r2, w2, o2
                        target_runs = r1 + 1
                elif s1:
                    runs, wickets, overs = r1, w1, o1
                elif s2:
                    runs, wickets, overs = r2, w2, o2

                # Detect Events
                current_score = ScoreService.get_score(db, match_id)
                event = None
                
                if current_score:
                    if runs > current_score.runs:
                        diff = runs - current_score.runs
                        if diff == 6: event = "SIX"
                        elif diff == 4: event = "FOUR"
                    if wickets > current_score.wickets:
                        event = "WICKET"

                score_update = ScoreUpdate(
                    runs=runs,
                    wickets=wickets,
                    overs=overs,
                    last_event=event,
                    target_runs=target_runs
                )
                
                updated_score = ScoreService.update_score(db, match_id, score_update)
                
                if updated_score:
                    broadcast_message = {
                        "type": "score_update",
                        "match_id": match_id,
                        "runs": updated_score.runs,
                        "wickets": updated_score.wickets,
                        "overs": updated_score.overs,
                        "event": updated_score.last_event,
                        "detailed_status": detailed_status,
                        "target_runs": updated_score.target_runs
                    }
                    await manager.broadcast_to_match(match_id, broadcast_message)
                    logger.info(f"Synced CricAPI match {match_id} (runs: {runs})")

        except Exception as e:
            logger.error(f"Sync failed for match {match_id}: {str(e)}")

    @staticmethod
    def _parse_score_string(score_str: str):
        """Parses a string like '124/8 (15.2)' into (runs, wickets, overs)"""
        # Default values
        runs = 0
        wickets = 0
        overs = "0.0"
        
        try:
            # Match runs/wickets: 124/8
            rw_match = re.search(r"(\d+)/(\d+)", score_str)
            if rw_match:
                runs = int(rw_match.group(1))
                wickets = int(rw_match.group(2))
            else:
                # Case where it's just runs (no wickets yet): 124
                runs_match = re.search(r"^(\d+)", score_str)
                if runs_match:
                    runs = int(runs_match.group(1))

            # Match overs: (15.2)
            o_match = re.search(r"\((\d+\.?\d*)\)", score_str)
            if o_match:
                overs = o_match.group(1)
        except Exception as e:
            logger.warning(f"Failed to parse score string '{score_str}': {e}")
            
        return runs, wickets, overs

    @classmethod
    async def get_live_matches(cls):
        """Get current matches list from cricapi.com"""
        api_key = settings.CRICKET_API_KEY
        if not api_key:
            return []
            
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                url = f"{cls.BASE_URL}?apikey={api_key}"
                response = await client.get(url)
                response.raise_for_status()
                data = response.json()
                
                matches_list = data.get("data", [])
                return [{
                    "id": m.get("id"),
                    "name": m.get("name") or f"{m.get('t1')} vs {m.get('t2')}",
                    "status": m.get("status"),
                    "t1": m.get("t1"),
                    "t2": m.get("t2"),
                    "t1s": m.get("t1s"),
                    "t2s": m.get("t2s")
                } for m in matches_list]
        except Exception as e:
            logger.error(f"Failed to fetch live matches from CricAPI: {str(e)}")
            return []

