from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime


class PortfolioCreate(BaseModel):
    """Portföy oluşturma şeması"""
    title: str
    description: Optional[str] = None
    skills: Optional[List[str]] = []
    experience_years: int = 0
    hourly_rate: float = 0.0
    location: Optional[str] = None
    bio: Optional[str] = None


class PortfolioUpdate(BaseModel):
    """Portföy güncelleme şeması"""
    title: Optional[str] = None
    description: Optional[str] = None
    skills: Optional[List[str]] = None
    experience_years: Optional[int] = None
    hourly_rate: Optional[float] = None
    location: Optional[str] = None
    bio: Optional[str] = None
    education: Optional[List[Dict[str, Any]]] = None
    work_experience: Optional[List[Dict[str, Any]]] = None
    certifications: Optional[List[Dict[str, Any]]] = None
    languages: Optional[List[Dict[str, Any]]] = None
    social_links: Optional[Dict[str, str]] = None


class PortfolioResponse(BaseModel):
    """Portföy yanıt şeması"""
    id: int
    user_id: int
    title: str
    description: Optional[str] = None
    skills: List[str] = []
    experience_years: int
    hourly_rate: float
    total_earnings: float
    completed_projects: int
    rating: float
    total_reviews: int
    cv_url: Optional[str] = None
    avatar_url: Optional[str] = None
    location: Optional[str] = None
    bio: Optional[str] = None
    education: List[Dict[str, Any]] = []
    work_experience: List[Dict[str, Any]] = []
    certifications: List[Dict[str, Any]] = []
    languages: List[Dict[str, Any]] = []
    social_links: Dict[str, str] = {}
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True 