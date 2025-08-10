from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class ProjectCreate(BaseModel):
    """Proje oluşturma şeması"""
    title: str
    description: str
    budget_min: float
    budget_max: float
    difficulty_level: str = "medium"  # easy, medium, hard
    category_id: Optional[int] = None
    deadline: Optional[datetime] = None
    is_featured: bool = False
    required_skills: Optional[List[str]] = None


class ProjectUpdate(BaseModel):
    """Proje güncelleme şeması"""
    title: Optional[str] = None
    description: Optional[str] = None
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    difficulty_level: Optional[str] = None
    category_id: Optional[int] = None
    deadline: Optional[datetime] = None
    is_featured: Optional[bool] = None
    status: Optional[str] = None
    required_skills: Optional[List[str]] = None


class ProjectResponse(BaseModel):
    """Proje yanıt şeması"""
    id: int
    title: str
    description: str
    budget_min: float
    budget_max: float
    difficulty_level: str
    client_id: int
    category_id: Optional[int] = None
    deadline: Optional[datetime] = None
    is_featured: bool = False
    status: str = "open"
    created_at: datetime
    
    class Config:
        from_attributes = True


class ProjectList(BaseModel):
    """Proje listesi şeması"""
    projects: List[ProjectResponse]
    total: int
    page: int
    limit: int
    has_next: bool
    has_prev: bool 