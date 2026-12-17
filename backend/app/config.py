from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "NEONTHREAD // Cyber-Fashion 3D API"
    secret_key: str = "neonthread-cyber-secret-key-2026"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 120
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    class Config:
        env_file = ".env"


settings = Settings()
