from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from enum import Enum

class MatchStatus(str, Enum):
    UPCOMING = "UPCOMING"
    LIVE = "LIVE"
    COMPLETED = "COMPLETED"

# Team Schemas
class TeamBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    logo_url: Optional[str] = None

class TeamCreate(TeamBase):
    pass

class TeamUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    logo_url: Optional[str] = None

class Team(TeamBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Match Schemas
class MatchBase(BaseModel):
    team_a_id: int
    team_b_id: int
    start_time: datetime
    external_id: Optional[str] = None

class MatchCreate(MatchBase):
    pass

class MatchUpdate(BaseModel):
    status: Optional[MatchStatus] = None
    start_time: Optional[datetime] = None
    external_id: Optional[str] = None
    detailed_status: Optional[str] = None

class Match(MatchBase):
    id: int
    status: MatchStatus
    external_id: Optional[str] = None
    detailed_status: Optional[str] = None
    created_at: datetime
    team_a: Optional[Team] = None
    team_b: Optional[Team] = None
    
    class Config:
        from_attributes = True

# Score Schemas
class ScoreBase(BaseModel):
    runs: int = Field(default=0, ge=0)
    wickets: int = Field(default=0, ge=0, le=10)
    target_runs: Optional[int] = None
    overs: str = Field(default="0.0", pattern=r"^\d+\.\d$")
    last_event: Optional[str] = None

class ScoreCreate(ScoreBase):
    match_id: int

class ScoreUpdate(BaseModel):
    runs: Optional[int] = Field(None, ge=0)
    wickets: Optional[int] = Field(None, ge=0, le=10)
    target_runs: Optional[int] = None
    overs: Optional[str] = Field(None, pattern=r"^\d+\.\d$")
    last_event: Optional[str] = None

class Score(ScoreBase):
    id: int
    match_id: int
    last_updated: datetime
    
    class Config:
        from_attributes = True

# WebSocket Message Schema
class ScoreUpdateMessage(BaseModel):
    match_id: int
    runs: int
    wickets: int
    target_runs: Optional[int] = None
    overs: str
    event: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

# Match with Score
class MatchWithScore(Match):
    score: Optional[Score] = None
