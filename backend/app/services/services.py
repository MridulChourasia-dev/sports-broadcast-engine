from sqlalchemy.orm import Session
from app.models.models import Team, Match, Score, MatchStatus
from app.schemas.schemas import TeamCreate, TeamUpdate, MatchCreate, MatchUpdate, ScoreUpdate
from typing import List, Optional
from datetime import datetime

class TeamService:
    @staticmethod
    def create_team(db: Session, team: TeamCreate) -> Team:
        db_team = Team(**team.model_dump())
        db.add(db_team)
        db.commit()
        db.refresh(db_team)
        return db_team
    
    @staticmethod
    def get_team(db: Session, team_id: int) -> Optional[Team]:
        return db.query(Team).filter(Team.id == team_id).first()
    
    @staticmethod
    def get_teams(db: Session, skip: int = 0, limit: int = 100) -> List[Team]:
        return db.query(Team).offset(skip).limit(limit).all()
    
    @staticmethod
    def update_team(db: Session, team_id: int, team_update: TeamUpdate) -> Optional[Team]:
        db_team = db.query(Team).filter(Team.id == team_id).first()
        if db_team:
            update_data = team_update.model_dump(exclude_unset=True)
            for key, value in update_data.items():
                setattr(db_team, key, value)
            db.commit()
            db.refresh(db_team)
        return db_team
    
    @staticmethod
    def delete_team(db: Session, team_id: int) -> bool:
        db_team = db.query(Team).filter(Team.id == team_id).first()
        if db_team:
            db.delete(db_team)
            db.commit()
            return True
        return False

class MatchService:
    @staticmethod
    def create_match(db: Session, match: MatchCreate) -> Match:
        db_match = Match(**match.model_dump())
        db.add(db_match)
        db.commit()
        db.refresh(db_match)
        
        # Create initial score entry
        initial_score = Score(match_id=db_match.id, runs=0, wickets=0, overs="0.0")
        db.add(initial_score)
        db.commit()
        
        return db_match
    
    @staticmethod
    def get_match(db: Session, match_id: int) -> Optional[Match]:
        return db.query(Match).filter(Match.id == match_id).first()
    
    @staticmethod
    def get_matches(db: Session, status: Optional[MatchStatus] = None, skip: int = 0, limit: int = 100) -> List[Match]:
        query = db.query(Match)
        if status:
            query = query.filter(Match.status == status)
        return query.offset(skip).limit(limit).all()
    
    @staticmethod
    def update_match(db: Session, match_id: int, match_update: MatchUpdate) -> Optional[Match]:
        db_match = db.query(Match).filter(Match.id == match_id).first()
        if db_match:
            update_data = match_update.model_dump(exclude_unset=True)
            for key, value in update_data.items():
                setattr(db_match, key, value)
            db.commit()
            db.refresh(db_match)
        return db_match
    
    @staticmethod
    def delete_match(db: Session, match_id: int) -> bool:
        db_match = db.query(Match).filter(Match.id == match_id).first()
        if db_match:
            db.delete(db_match)
            db.commit()
            return True
        return False

class ScoreService:
    @staticmethod
    def get_score(db: Session, match_id: int) -> Optional[Score]:
        return db.query(Score).filter(Score.match_id == match_id).first()
    
    @staticmethod
    def update_score(db: Session, match_id: int, score_update: ScoreUpdate) -> Optional[Score]:
        db_score = db.query(Score).filter(Score.match_id == match_id).first()
        if db_score:
            update_data = score_update.model_dump(exclude_unset=True)
            for key, value in update_data.items():
                setattr(db_score, key, value)
            db_score.last_updated = datetime.utcnow()
            db.commit()
            db.refresh(db_score)
        return db_score
