from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # App
    APP_NAME: str = "PsychoAI AI Services"
    DEBUG: bool = True

    # Security
    INTERNAL_API_KEY: str = "dev-internal-key"
    CORS_ORIGINS: List[str] = ["http://localhost:5000"]

    # LLM
    LLM_PROVIDER: str = "openai"  # openai | anthropic | google
    LLM_API_KEY: str = ""
    LLM_MODEL: str = "gpt-4o-mini"
    LLM_MAX_TOKENS: int = 1024
    LLM_TEMPERATURE: float = 0.7

    class Config:
        env_file = "../../../.env"
        env_file_encoding = "utf-8"
        case_sensitive = True


settings = Settings()
