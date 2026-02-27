from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base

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
