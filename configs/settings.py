from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "Gemini Real-Time Screen & Voice AI"
    GEMINI_API_KEY: str
    DEEPGRAM_API_KEY: str
    CARTESIA_API_KEY: str
    GEMINI_MODEL: str = "gemini-2.5-flash"
    MAX_IMAGE_WIDTH: int = 1280

    class Config:
        env_file = ".env"

settings = Settings()
