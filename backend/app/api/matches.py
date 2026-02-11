from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.db.database import get_db
from app.schemas.schemas import Match, MatchCreate, MatchUpdate, MatchWithScore, MatchStatus
from app.services.services import MatchService, ScoreService

router = APIRouter(prefix="/matches", tags=["matches"])

from app.services.cricket_api import CricketDataService

@router.get("/external/current")
async def get_external_matches():
    """Get list of current matches from cricketdata.org"""
    return await CricketDataService.get_live_matches()

@router.post("/", response_model=Match, status_code=status.HTTP_201_CREATED)
def create_match(match: MatchCreate, db: Session = Depends(get_db)):
    """Create a new match"""
    return MatchService.create_match(db, match)

@router.get("/", response_model=List[Match])
def get_matches(
    status: Optional[MatchStatus] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get all matches, optionally filtered by status"""
    return MatchService.get_matches(db, status, skip, limit)

@router.get("/{match_id}", response_model=MatchWithScore)
def get_match(match_id: int, db: Session = Depends(get_db)):
    """Get a specific match by ID with score"""
    match = MatchService.get_match(db, match_id)
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    
    # Get score for the match
    score = ScoreService.get_score(db, match_id)
    
    # Convert to dict and add score
    match_dict = {
        "id": match.id,
        "team_a_id": match.team_a_id,
        "team_b_id": match.team_b_id,
        "status": match.status,
        "start_time": match.start_time,
        "created_at": match.created_at,
        "team_a": match.team_a,
        "team_b": match.team_b,
        "score": score
    }
    
    return match_dict

@router.put("/{match_id}", response_model=Match)
def update_match(match_id: int, match_update: MatchUpdate, db: Session = Depends(get_db)):
    """Update a match"""
    match = MatchService.update_match(db, match_id, match_update)
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    return match

@router.delete("/{match_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_match(match_id: int, db: Session = Depends(get_db)):
    """Delete a match"""
    success = MatchService.delete_match(db, match_id)
    if not success:
        raise HTTPException(status_code=404, detail="Match not found")
    return None
