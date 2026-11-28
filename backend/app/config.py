from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    database_url: str = "sqlite:///./data/traffic.db"
    upload_dir: str = "./data/uploads"
    processed_dir: str = "./data/processed"
    yolo_model: str = "yolo11n.pt"
    confidence_threshold: float = 0.35
    frame_skip: int = 2
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()
Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
Path(settings.processed_dir).mkdir(parents=True, exist_ok=True)
Path("./data").mkdir(parents=True, exist_ok=True)