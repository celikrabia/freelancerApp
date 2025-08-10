from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
import redis
from loguru import logger

from app.core.config import settings

# SQLite Engine (geliştirme için)
engine = create_engine(
    "sqlite:///./freelancer.db",
    connect_args={"check_same_thread": False},
    echo=settings.DEBUG
)

# Session Factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base Model
Base = declarative_base()


def get_db():
    """Veritabanı session'ı döndür"""
    db = SessionLocal()
    try:
        yield db
    except Exception as e:
        logger.error(f"Veritabanı hatası: {e}")
        db.rollback()
        raise
    finally:
        db.close()


# Redis Connection
try:
    redis_client = redis.from_url(
        settings.REDIS_URL,
        decode_responses=True,
        socket_connect_timeout=5,
        socket_timeout=5
    )
    # Test connection
    redis_client.ping()
    logger.info("✅ Redis bağlantısı başarılı")
except Exception as e:
    logger.warning(f"⚠️ Redis bağlantısı başarısız: {e}")
    redis_client = None


def get_redis():
    """Redis client döndür"""
    return redis_client


# Database Health Check
def check_database_health():
    """Veritabanı sağlık kontrolü"""
    try:
        db = SessionLocal()
        db.execute("SELECT 1")
        db.close()
        return True
    except Exception as e:
        logger.error(f"Veritabanı sağlık kontrolü başarısız: {e}")
        return False


def check_redis_health():
    """Redis sağlık kontrolü"""
    try:
        if redis_client:
            redis_client.ping()
            return True
        return False
    except Exception as e:
        logger.error(f"Redis sağlık kontrolü başarısız: {e}")
        return False 