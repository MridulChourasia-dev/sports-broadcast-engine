from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import teams, matches, scores
from app.db.database import engine, Base
from app.core.config import settings

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Real-Time Cricket Broadcast Engine",
    description="Production-grade real-time cricket scoring platform with WebSockets",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

import asyncio
from app.services.cricket_api import CricketDataService
from app.services.services import MatchService
from app.db.database import SessionLocal
from app.schemas.schemas import MatchStatus

async def score_sync_loop():
    """Background loop to sync scores for live matches"""
    while True:
        try:
            db = SessionLocal()
            # Get all live matches
            live_matches = MatchService.get_matches(db, status=MatchStatus.LIVE)
            
            for match in live_matches:
                if match.external_id:
                    await CricketDataService.sync_match_score(db, match.id)
            
            db.close()
        except Exception as e:
            print(f"Error in background sync loop: {e}")
        
        # Wait for 30 seconds before next sync
        await asyncio.sleep(30)

@app.on_event("startup")
async def startup_event():
    # Start the background sync loop
    asyncio.create_task(score_sync_loop())

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],  # Frontend URLs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(teams.router, prefix="/api")
app.include_router(matches.router, prefix="/api")
app.include_router(scores.router, prefix="/api")

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Real-Time Cricket Broadcast Engine API",
        "version": "1.0.0",
        "docs": "/docs",
        "websocket": "/api/scores/ws/{match_id}"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "cricket-broadcast-engine"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
