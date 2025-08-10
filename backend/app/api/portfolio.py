from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from datetime import datetime
import json

from app.core.database import get_db
from app.models.user import User
from app.models.portfolio import Portfolio
from app.models.project import Project
from app.models.proposal import Proposal
from app.api.auth import get_current_user
from app.schemas.portfolio import PortfolioCreate, PortfolioUpdate, PortfolioResponse

router = APIRouter(tags=["Portfolio"])


@router.get("/me")
async def get_my_portfolio(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Kullanıcının kendi portföyünü getir"""
    portfolio = db.query(Portfolio).filter(Portfolio.user_id == current_user.id).first()
    if not portfolio:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Portfolio not found"
        )
    
    # Kullanıcı istatistiklerini hesapla
    completed_projects = db.query(Project).filter(
        Project.freelancer_id == current_user.id,
        Project.status == "completed"
    ).count()
    
    total_earnings = db.query(Project).filter(
        Project.freelancer_id == current_user.id,
        Project.status == "completed"
    ).with_entities(func.sum(Project.budget)).scalar() or 0
    
    # Ortalama rating hesapla
    reviews = db.query(Project).filter(
        Project.freelancer_id == current_user.id,
        Project.rating.isnot(None)
    ).with_entities(Project.rating).all()
    
    avg_rating = 0
    total_reviews = len(reviews)
    if total_reviews > 0:
        avg_rating = sum([r.rating for r in reviews]) / total_reviews
    
    return {
        "id": portfolio.id,
        "user_id": portfolio.user_id,
        "title": portfolio.title,
        "description": portfolio.description,
        "skills": portfolio.skills or [],
        "experience_years": portfolio.experience_years,
        "hourly_rate": portfolio.hourly_rate,
        "total_earnings": total_earnings,
        "completed_projects": completed_projects,
        "rating": round(avg_rating, 1),
        "total_reviews": total_reviews,
        "cv_url": portfolio.cv_url,
        "avatar_url": portfolio.avatar_url,
        "location": portfolio.location,
        "bio": portfolio.bio,
        "education": portfolio.education or [],
        "work_experience": portfolio.work_experience or [],
        "certifications": portfolio.certifications or [],
        "languages": portfolio.languages or [],
        "social_links": portfolio.social_links or {}
    }


@router.post("/")
async def create_portfolio(
    portfolio_data: PortfolioCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Yeni portföy oluştur"""
    existing_portfolio = db.query(Portfolio).filter(Portfolio.user_id == current_user.id).first()
    if existing_portfolio:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Portfolio already exists"
        )
    
    db_portfolio = Portfolio(
        user_id=current_user.id,
        title=portfolio_data.title,
        description=portfolio_data.description,
        skills=portfolio_data.skills,
        experience_years=portfolio_data.experience_years,
        hourly_rate=portfolio_data.hourly_rate,
        location=portfolio_data.location,
        bio=portfolio_data.bio
    )
    
    db.add(db_portfolio)
    db.commit()
    db.refresh(db_portfolio)
    
    return {
        "id": db_portfolio.id,
        "user_id": db_portfolio.user_id,
        "title": db_portfolio.title,
        "description": db_portfolio.description,
        "skills": db_portfolio.skills or [],
        "experience_years": db_portfolio.experience_years,
        "hourly_rate": db_portfolio.hourly_rate,
        "total_earnings": 0,
        "completed_projects": 0,
        "rating": 0,
        "total_reviews": 0,
        "cv_url": db_portfolio.cv_url,
        "avatar_url": db_portfolio.avatar_url,
        "location": db_portfolio.location,
        "bio": db_portfolio.bio,
        "education": db_portfolio.education or [],
        "work_experience": db_portfolio.work_experience or [],
        "certifications": db_portfolio.certifications or [],
        "languages": db_portfolio.languages or [],
        "social_links": db_portfolio.social_links or {}
    }


@router.put("/me")
async def update_portfolio(
    portfolio_data: PortfolioUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Portföy güncelle"""
    portfolio = db.query(Portfolio).filter(Portfolio.user_id == current_user.id).first()
    if not portfolio:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Portfolio not found"
        )
    
    update_data = portfolio_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(portfolio, field, value)
    
    db.commit()
    db.refresh(portfolio)
    
    # Return the updated portfolio data
    return {
        "id": portfolio.id,
        "user_id": portfolio.user_id,
        "title": portfolio.title,
        "description": portfolio.description,
        "skills": portfolio.skills or [],
        "experience_years": portfolio.experience_years,
        "hourly_rate": portfolio.hourly_rate,
        "total_earnings": portfolio.total_earnings or 0,
        "completed_projects": portfolio.completed_projects or 0,
        "rating": portfolio.rating or 0,
        "total_reviews": portfolio.total_reviews or 0,
        "cv_url": portfolio.cv_url,
        "avatar_url": portfolio.avatar_url,
        "location": portfolio.location,
        "bio": portfolio.bio,
        "education": portfolio.education or [],
        "work_experience": portfolio.work_experience or [],
        "certifications": portfolio.certifications or [],
        "languages": portfolio.languages or [],
        "social_links": portfolio.social_links or {},
        "created_at": portfolio.created_at,
        "updated_at": portfolio.updated_at
    }


@router.get("/projects")
async def get_my_projects(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Kullanıcının tamamladığı projeleri getir"""
    projects = db.query(Project).filter(
        Project.freelancer_id == current_user.id,
        Project.status == "completed"
    ).order_by(Project.completed_at.desc()).all()
    
    result = []
    for project in projects:
        client = db.query(User).filter(User.id == project.client_id).first()
        result.append({
            "id": project.id,
            "title": project.title,
            "description": project.description,
            "client_name": client.full_name if client else "Unknown",
            "budget": project.budget,
            "completed_at": project.completed_at,
            "rating": project.rating or 0,
            "review": project.client_review,
            "skills_used": project.skills_used or [],
            "status": project.status
        })
    
    return result


@router.post("/upload-cv")
async def upload_cv(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """CV yükle"""
    if not file.filename.endswith(('.pdf', '.doc', '.docx')):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF, DOC, and DOCX files are allowed"
        )
    
    portfolio = db.query(Portfolio).filter(Portfolio.user_id == current_user.id).first()
    if not portfolio:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Portfolio not found"
        )
    
    # Dosyayı kaydet
    file_path = f"uploads/cv/{current_user.id}_{file.filename}"
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
    
    portfolio.cv_url = f"/uploads/cv/{current_user.id}_{file.filename}"
    db.commit()
    
    return {"cv_url": portfolio.cv_url}


@router.post("/upload-avatar")
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Avatar yükle"""
    if not file.filename.lower().endswith(('.png', '.jpg', '.jpeg', '.gif')):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only image files are allowed"
        )
    
    portfolio = db.query(Portfolio).filter(Portfolio.user_id == current_user.id).first()
    if not portfolio:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Portfolio not found"
        )
    
    # Dosyayı kaydet
    file_path = f"uploads/avatars/{current_user.id}_{file.filename}"
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
    
    portfolio.avatar_url = f"/uploads/avatars/{current_user.id}_{file.filename}"
    db.commit()
    
    return {"avatar_url": portfolio.avatar_url}


@router.get("/{user_id}")
async def get_user_portfolio(
    user_id: int,
    db: Session = Depends(get_db)
):
    """Başka bir kullanıcının portföyünü getir (public)"""
    portfolio = db.query(Portfolio).filter(Portfolio.user_id == user_id).first()
    if not portfolio:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Portfolio not found"
        )
    
    user = db.query(User).filter(User.id == user_id).first()
    
    # Kullanıcı istatistiklerini hesapla
    completed_projects = db.query(Project).filter(
        Project.freelancer_id == user_id,
        Project.status == "completed"
    ).count()
    
    total_earnings = db.query(Project).filter(
        Project.freelancer_id == user_id,
        Project.status == "completed"
    ).with_entities(func.sum(Project.budget)).scalar() or 0
    
    # Ortalama rating hesapla
    reviews = db.query(Project).filter(
        Project.freelancer_id == user_id,
        Project.rating.isnot(None)
    ).with_entities(Project.rating).all()
    
    avg_rating = 0
    total_reviews = len(reviews)
    if total_reviews > 0:
        avg_rating = sum([r.rating for r in reviews]) / total_reviews
    
    return {
        "id": portfolio.id,
        "user_id": portfolio.user_id,
        "title": portfolio.title,
        "description": portfolio.description,
        "skills": portfolio.skills or [],
        "experience_years": portfolio.experience_years,
        "hourly_rate": portfolio.hourly_rate,
        "total_earnings": total_earnings,
        "completed_projects": completed_projects,
        "rating": round(avg_rating, 1),
        "total_reviews": total_reviews,
        "cv_url": portfolio.cv_url,
        "avatar_url": portfolio.avatar_url,
        "location": portfolio.location,
        "bio": portfolio.bio,
        "education": portfolio.education or [],
        "work_experience": portfolio.work_experience or [],
        "certifications": portfolio.certifications or [],
        "languages": portfolio.languages or [],
        "social_links": portfolio.social_links or {},
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "user_type": user.user_type
        }
    } 