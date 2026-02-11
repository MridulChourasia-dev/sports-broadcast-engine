from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from app.db.database import Base

class MatchStatus(str, enum.Enum):
    UPCOMING = "UPCOMING"
    LIVE = "LIVE"
    COMPLETED = "COMPLETED"

class Team(Base):
    __tablename__ = "teams"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False, index=True)
    logo_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    home_matches = relationship("Match", foreign_keys="Match.team_a_id", back_populates="team_a")
    away_matches = relationship("Match", foreign_keys="Match.team_b_id", back_populates="team_b")

class Match(Base):
    __tablename__ = "matches"
    
    id = Column(Integer, primary_key=True, index=True)
    team_a_id = Column(Integer, ForeignKey("teams.id"), nullable=False)
    team_b_id = Column(Integer, ForeignKey("teams.id"), nullable=False)
    status = Column(SQLEnum(MatchStatus), default=MatchStatus.UPCOMING, nullable=False)
    start_time = Column(DateTime, nullable=False)
    external_id = Column(String, nullable=True)  # ID from cricketdata.org
    detailed_status = Column(String, nullable=True) # e.g. "Match starts in 10 mins"
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    team_a = relationship("Team", foreign_keys=[team_a_id], back_populates="home_matches")
    team_b = relationship("Team", foreign_keys=[team_b_id], back_populates="away_matches")
    scores = relationship("Score", back_populates="match", cascade="all, delete-orphan")

class Score(Base):
    __tablename__ = "scores"
    
    id = Column(Integer, primary_key=True, index=True)
    match_id = Column(Integer, ForeignKey("matches.id"), nullable=False, unique=True)
    runs = Column(Integer, default=0)
    wickets = Column(Integer, default=0)
    target_runs = Column(Integer, nullable=True) # Runs needed to win
    overs = Column(String, default="0.0")  # Format: "17.2"
    last_event = Column(String, nullable=True)  # "WICKET", "SIX", "FOUR", etc.
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    match = relationship("Match", back_populates="scores")
