from fastapi import APIRouter, Depends, HTTPException, status, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.schemas import Score, ScoreUpdate
from app.services.services import ScoreService, MatchService
from app.websocket.manager import manager

router = APIRouter(prefix="/scores", tags=["scores"])

@router.get("/{match_id}", response_model=Score)
def get_score(match_id: int, db: Session = Depends(get_db)):
    """Get the current score for a match"""
    score = ScoreService.get_score(db, match_id)
    if not score:
        raise HTTPException(status_code=404, detail="Score not found for this match")
    return score

@router.put("/{match_id}", response_model=Score)
async def update_score(match_id: int, score_update: ScoreUpdate, db: Session = Depends(get_db)):
    """Update the score for a match and broadcast to all connected clients"""
    # Verify match exists
    match = MatchService.get_match(db, match_id)
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    
    # Update score
    score = ScoreService.update_score(db, match_id, score_update)
    if not score:
        raise HTTPException(status_code=404, detail="Score not found for this match")
    
    # Broadcast update to all connected clients
    broadcast_message = {
        "type": "score_update",
        "match_id": match_id,
        "runs": score.runs,
        "wickets": score.wickets,
        "overs": score.overs,
        "event": score.last_event,
    }
    
    await manager.broadcast_to_match(match_id, broadcast_message)
    
    return score

@router.websocket("/ws/{match_id}")
async def websocket_endpoint(websocket: WebSocket, match_id: int):
    """WebSocket endpoint for real-time score updates"""
    await manager.connect(websocket, match_id)
    
    try:
        # Send initial connection message
        await manager.send_personal_message(
            f'{{"type": "connection", "message": "Connected to match {match_id}", "match_id": {match_id}}}',
            websocket
        )
        
        # Keep connection alive and listen for messages
        while True:
            data = await websocket.receive_text()
            # Echo back for heartbeat/ping purposes
            await manager.send_personal_message(
                f'{{"type": "pong", "message": "Server received: {data}"}}',
                websocket
            )
    except WebSocketDisconnect:
        manager.disconnect(websocket, match_id)
    except Exception as e:
        print(f"WebSocket error: {e}")
        manager.disconnect(websocket, match_id)
