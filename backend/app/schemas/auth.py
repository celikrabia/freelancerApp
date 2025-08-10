from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class UserCreate(BaseModel):
    """Kullanıcı kayıt şeması"""
    email: EmailStr
    password: str
    full_name: str
    user_type: str = "freelancer"  # freelancer, client, admin
    location: Optional[str] = None
    bio: Optional[str] = None


class UserLogin(BaseModel):
    """Kullanıcı giriş şeması"""
    email: EmailStr
    password: str


class Token(BaseModel):
    """Token şeması"""
    access_token: str
    token_type: str


class UserResponse(BaseModel):
    """Kullanıcı yanıt şeması"""
    id: int
    email: str
    full_name: str
    user_type: str
    location: Optional[str] = None
    bio: Optional[str] = None
    is_verified: bool = False
    created_at: datetime
    
    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    """Kullanıcı güncelleme şeması"""
    full_name: Optional[str] = None
    location: Optional[str] = None
    bio: Optional[str] = None
    hourly_rate: Optional[float] = None
    skills: Optional[list] = None 