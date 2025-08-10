from pydantic_settings import BaseSettings
from typing import List, Optional
import os


class Settings(BaseSettings):
    # Uygulama ayarları
    APP_NAME: str = "AI Freelancer Platform"
    VERSION: str = "1.0.0"
    DEBUG: bool = True
    
    # Güvenlik
    SECRET_KEY: str = "your-secret-key-here-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # Veritabanı
    DATABASE_URL: str = "sqlite:///./freelancer.db"
    
    # Redis
    REDIS_URL: str = "redis://localhost:6379"
    
    # CORS
    ALLOWED_HOSTS: List[str] = ["http://localhost:3000", "http://localhost:3001", "http://localhost:8000", "http://127.0.0.1:3000", "http://127.0.0.1:3001", "http://127.0.0.1:8000"]
    
    # AI API Keys
    OPENAI_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    COHERE_API_KEY: str = ""
    GOOGLE_API_KEY: str = ""
    
    # Email
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_TLS: bool = True
    SMTP_SSL: bool = False
    
    # Payment (Stripe)
    STRIPE_SECRET_KEY: str = ""
    STRIPE_PUBLISHABLE_KEY: str = ""
    STRIPE_WEBHOOK_SECRET: str = ""
    
    # File Upload
    UPLOAD_DIR: str = "uploads"
    MAX_FILE_SIZE: int = 10 * 1024 * 1024  # 10MB
    ALLOWED_EXTENSIONS: str = ".jpg,.jpeg,.png,.pdf,.doc,.docx"
    
    # Application Settings
    LOG_LEVEL: str = "INFO"
    CACHE_TTL: int = 3600
    RATE_LIMIT_PER_MINUTE: int = 60
    
    # AI Model Settings
    AI_MODEL_PROVIDER: str = "openai"
    AI_MODEL_NAME: str = "gpt-3.5-turbo"
    AI_MAX_TOKENS: int = 1000
    AI_TEMPERATURE: float = 0.7
    
    # Matching Algorithm
    MATCHING_THRESHOLD: float = 0.7
    MAX_MATCHES_PER_PROJECT: int = 10
    
    # Commission
    PLATFORM_COMMISSION_RATE: float = 0.10
    
    # Frontend URLs
    NEXT_PUBLIC_API_URL: str = "http://localhost:8000"
    NEXT_PUBLIC_UPLOAD_URL: str = "http://localhost:8000/api/v1/upload"
    
    class Config:
        # env_file = ".env"  # Geçici olarak devre dışı
        case_sensitive = True


# Settings instance
settings = Settings()

# Gerekli dizinleri oluştur
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs("logs", exist_ok=True) 