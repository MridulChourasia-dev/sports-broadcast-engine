from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from app.db.database import Base

class MatchStatus(str, enum.Enum):
    UPCOMING = "UPCOMING"
    LIVE = "LIVE"
    COMPLETED = "COMPLETED"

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
    commentary = relationship("Commentary", back_populates="match", cascade="all, delete-orphan")
