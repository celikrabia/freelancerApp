from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from app.core.database import get_db
from app.models.user import User
from app.models.portfolio import Portfolio
from app.models.review import Review
from app.api.auth import get_current_user
from app.schemas.user import UserResponse

router = APIRouter(prefix="/freelancers", tags=["Freelancers"])


@router.get("/", response_model=dict)
async def get_freelancers(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    skills: Optional[str] = None,
    location: Optional[str] = None,
    rating_min: Optional[float] = None,
    db: Session = Depends(get_db)
):
    """Freelancer'ları listele"""
    query = db.query(User).filter(User.user_type == "freelancer", User.status == "active")
    
    # Arama filtresi
    if search:
        query = query.filter(
            (User.full_name.ilike(f"%{search}%")) |
            (User.bio.ilike(f"%{search}%")) |
            (User.location.ilike(f"%{search}%"))
        )
    
    # Konum filtresi
    if location:
        query = query.filter(User.location.ilike(f"%{location}%"))
    
    # Toplam sayı
    total = query.count()
    
    # Sayfalama
    freelancers = query.offset(skip).limit(limit).all()
    
    # Freelancer bilgilerini hazırla
    freelancer_list = []
    for freelancer in freelancers:
        # Ortalama rating hesapla
        reviews = db.query(Review).filter(Review.reviewee_id == freelancer.id).all()
        avg_rating = sum(review.rating for review in reviews) / len(reviews) if reviews else 0
        
        # Portfolio bilgileri
        portfolio = db.query(Portfolio).filter(Portfolio.user_id == freelancer.id).first()
        
        freelancer_data = {
            "id": freelancer.id,
            "full_name": freelancer.full_name,
            "email": freelancer.email,
            "location": freelancer.location,
            "bio": freelancer.bio,
            "user_type": freelancer.user_type,
            "is_verified": freelancer.is_verified,
            "created_at": freelancer.created_at,
            "avg_rating": round(avg_rating, 1),
            "total_reviews": len(reviews),
            "portfolio": {
                "title": portfolio.title if portfolio else None,
                "description": portfolio.description if portfolio else None,
                "skills": portfolio.skills if portfolio else []
            } if portfolio else None
        }
        freelancer_list.append(freelancer_data)
    
    return {
        "freelancers": freelancer_list,
        "total": total,
        "skip": skip,
        "limit": limit
    }


@router.get("/{freelancer_id}", response_model=dict)
async def get_freelancer(
    freelancer_id: int,
    db: Session = Depends(get_db)
):
    """Belirli bir freelancer'ın detaylarını getir"""
    freelancer = db.query(User).filter(
        User.id == freelancer_id,
        User.user_type == "freelancer",
        User.status == "active"
    ).first()
    
    if not freelancer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Freelancer not found"
        )
    
    # Portfolio bilgileri
    portfolio = db.query(Portfolio).filter(Portfolio.user_id == freelancer.id).first()
    
    # Review'lar
    reviews = db.query(Review).filter(Review.reviewee_id == freelancer.id).all()
    avg_rating = sum(review.rating for review in reviews) / len(reviews) if reviews else 0
    
    return {
        "id": freelancer.id,
        "full_name": freelancer.full_name,
        "email": freelancer.email,
        "location": freelancer.location,
        "bio": freelancer.bio,
        "user_type": freelancer.user_type,
        "is_verified": freelancer.is_verified,
        "created_at": freelancer.created_at,
        "avg_rating": round(avg_rating, 1),
        "total_reviews": len(reviews),
        "portfolio": {
            "title": portfolio.title if portfolio else None,
            "description": portfolio.description if portfolio else None,
            "skills": portfolio.skills if portfolio else [],
            "projects": portfolio.projects if portfolio else []
        } if portfolio else None,
        "reviews": [
            {
                "id": review.id,
                "rating": review.rating,
                "comment": review.comment,
                "client_name": review.reviewer.full_name if review.reviewer else "Anonymous",
                "created_at": review.created_at
            }
            for review in reviews
        ]
    }


@router.put("/profile", response_model=UserResponse)
async def update_freelancer_profile(
    profile_data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Freelancer profilini güncelle"""
    if current_user.user_type != "freelancer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only freelancers can update their profile"
        )
    
    # Güncellenebilir alanlar
    if "full_name" in profile_data:
        current_user.full_name = profile_data["full_name"]
    if "location" in profile_data:
        current_user.location = profile_data["location"]
    if "bio" in profile_data:
        current_user.bio = profile_data["bio"]
    if "hourly_rate" in profile_data:
        try:
            current_user.hourly_rate = float(profile_data["hourly_rate"]) if profile_data["hourly_rate"] else None
        except (ValueError, TypeError):
            current_user.hourly_rate = None
    if "skills" in profile_data:
        current_user.skills_text = profile_data["skills"]
    if "website" in profile_data:
        current_user.website = profile_data["website"] if profile_data["website"] else None
    if "linkedin" in profile_data:
        current_user.linkedin = profile_data["linkedin"] if profile_data["linkedin"] else None
    if "github" in profile_data:
        current_user.github = profile_data["github"] if profile_data["github"] else None
    
    db.commit()
    db.refresh(current_user)
    
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        user_type=current_user.user_type,
        location=current_user.location,
        bio=current_user.bio,
        is_verified=current_user.is_verified,
        created_at=current_user.created_at
    ) 