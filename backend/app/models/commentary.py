from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base

class Commentary(Base):
    __tablename__ = "commentary"
    
    id = Column(Integer, primary_key=True, index=True)
    match_id = Column(Integer, ForeignKey("matches.id"), nullable=False)
    text = Column(String, nullable=False) # "Great shot for 4 runs!"
    event_type = Column(String, nullable=True) # "FOUR", "SIX", "WICKET", "NB", "WD"
    over = Column(String, nullable=True) # "12.4"
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    match = relationship("Match", back_populates="commentary")
