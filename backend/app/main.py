from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import uvicorn

from app.core.database import engine, Base
from app.api import auth_router, projects_router, admin_router, dashboard_router
from app.api.freelancers import router as freelancers_router
from app.api.messages import router as messages_router
from app.api.pricing import router as pricing_router
from app.api.ai import router as ai_router
from app.api.portfolio import router as portfolio_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    Base.metadata.create_all(bind=engine)
    print("🚀 AI Freelancer Platform başlatılıyor...")
    yield
    # Shutdown
    print("👋 AI Freelancer Platform kapatılıyor...")


app = FastAPI(
    title="AI Freelancer Platform",
    description="Yapay zeka destekli profesyonel freelancer platformu",
    version="1.0.0",
    lifespan=lifespan
)

# CORS ayarları
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://localhost:3003",
        "http://localhost:3004",
        "http://localhost:3005",
        "http://localhost:8000",
        "http://localhost:8001",
        "http://localhost:8002",
        "http://localhost:10000",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        "http://127.0.0.1:3002",
        "http://127.0.0.1:3003",
        "http://127.0.0.1:3004",
        "http://127.0.0.1:8000",
        "http://127.0.0.1:8001",
        "http://127.0.0.1:10000",
        "*"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API router'ları
app.include_router(auth_router, prefix="/api/v1")
app.include_router(projects_router, prefix="/api/v1")
app.include_router(freelancers_router, prefix="/api/v1")
app.include_router(admin_router, prefix="/api/v1/admin")
app.include_router(dashboard_router, prefix="/api/v1/dashboard")
app.include_router(portfolio_router, prefix="/api/v1/portfolio")
app.include_router(messages_router, prefix="/api/v1")
app.include_router(pricing_router, prefix="/api/v1")
app.include_router(ai_router, prefix="/api/v1")

# Health check
@app.get("/")
async def root():
    return {
        "message": "AI Freelancer Platform API",
        "version": "1.0.0",
        "status": "running"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    ) 