from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, Float, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base


class UserType(str, enum.Enum):
    """Kullanıcı türleri"""
    FREELANCER = "freelancer"
    CLIENT = "client"
    ADMIN = "admin"


class UserStatus(str, enum.Enum):
    """Kullanıcı durumları"""
    ACTIVE = "active"
    INACTIVE = "inactive"
    SUSPENDED = "suspended"
    PENDING = "pending"


class User(Base):
    """Kullanıcı modeli"""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(100), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    
    # Profil bilgileri
    bio = Column(Text, nullable=True)
    avatar_url = Column(String(500), nullable=True)
    phone = Column(String(20), nullable=True)
    location = Column(String(100), nullable=True)
    website = Column(String(200), nullable=True)
    linkedin = Column(String(200), nullable=True)
    github = Column(String(200), nullable=True)
    skills_text = Column(Text, nullable=True)  # JSON string olarak saklanacak
    
    # Kullanıcı türü ve durumu
    user_type = Column(Enum(UserType), default=UserType.FREELANCER)
    status = Column(Enum(UserStatus), default=UserStatus.PENDING)
    is_verified = Column(Boolean, default=False)
    is_premium = Column(Boolean, default=False)
    
    # Freelancer özel alanları
    hourly_rate = Column(Float, nullable=True)
    total_earnings = Column(Float, default=0.0)
    rating = Column(Float, default=0.0)
    total_reviews = Column(Integer, default=0)
    
    # Güvenlik
    email_verified_at = Column(DateTime, nullable=True)
    last_login = Column(DateTime, nullable=True)
    failed_login_attempts = Column(Integer, default=0)
    locked_until = Column(DateTime, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    projects = relationship("Project", back_populates="client", foreign_keys="Project.client_id")
    proposals = relationship("Proposal", back_populates="freelancer")
    sent_messages = relationship("Message", foreign_keys="Message.sender_id", back_populates="sender")
    received_messages = relationship("Message", foreign_keys="Message.recipient_id", back_populates="recipient")
    payments = relationship("Payment", back_populates="user")
    reviews_given = relationship("Review", foreign_keys="Review.reviewer_id", back_populates="reviewer")
    reviews_received = relationship("Review", foreign_keys="Review.reviewee_id", back_populates="reviewee")
    skills = relationship("Skill", secondary="user_skills", back_populates="users")
    portfolio = relationship("Portfolio", back_populates="user", uselist=False)
    
    def __repr__(self):
        return f"<User(id={self.id}, email='{self.email}', user_type='{self.user_type}')>"
    
    @property
    def is_freelancer(self):
        return self.user_type == UserType.FREELANCER
    
    @property
    def is_client(self):
        return self.user_type == UserType.CLIENT
    
    @property
    def is_admin(self):
        return self.user_type == UserType.ADMIN
    
    @property
    def is_active(self):
        return self.status == UserStatus.ACTIVE
    
    # Admin API için uyumluluk
    is_admin = Column(Boolean, default=False)
    
    @property
    def display_name(self):
        return self.full_name 