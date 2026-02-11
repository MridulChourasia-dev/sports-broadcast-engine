from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://cricket_user:cricket_pass@localhost:5432/cricket_db"
    SECRET_KEY: str = "your-secret-key-change-in-production-min-32-chars"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    CRICKET_API_KEY: str = ""
    
    class Config:
        env_file = ".env"

settings = Settings()
