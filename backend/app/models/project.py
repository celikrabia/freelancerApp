from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, Float, Enum, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base


class ProjectStatus(str, enum.Enum):
    """Proje durumları"""
    DRAFT = "draft"
    OPEN = "open"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    EXPIRED = "expired"


class ProjectType(str, enum.Enum):
    """Proje türleri"""
    FIXED = "fixed"
    HOURLY = "hourly"
    RECURRING = "recurring"


class ProjectPriority(str, enum.Enum):
    """Proje öncelikleri"""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"


class Project(Base):
    """Proje modeli"""
    __tablename__ = "projects"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False, index=True)
    description = Column(Text, nullable=False)
    short_description = Column(String(500), nullable=True)
    
    # Proje detayları
    project_type = Column(Enum(ProjectType), default=ProjectType.FIXED)
    status = Column(Enum(ProjectStatus), default=ProjectStatus.DRAFT)
    priority = Column(Enum(ProjectPriority), default=ProjectPriority.MEDIUM)
    difficulty_level = Column(String(20), default="medium")  # easy, medium, hard
    is_featured = Column(Boolean, default=False)
    
    # Bütçe bilgileri
    budget_min = Column(Float, nullable=True)
    budget_max = Column(Float, nullable=True)
    hourly_rate_min = Column(Float, nullable=True)
    hourly_rate_max = Column(Float, nullable=True)
    
    # Zaman bilgileri
    estimated_duration = Column(Integer, nullable=True)  # Gün cinsinden
    deadline = Column(DateTime, nullable=True)
    expires_at = Column(DateTime, nullable=True)
    
    # İlişkiler
    client_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    assigned_freelancer_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    freelancer_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # Tamamlayan freelancer
    
    # AI destekli alanlar
    ai_generated_description = Column(Text, nullable=True)
    ai_suggested_skills = Column(Text, nullable=True)  # JSON string
    ai_difficulty_score = Column(Float, nullable=True)
    ai_estimated_budget = Column(Float, nullable=True)
    
    # İstatistikler
    views_count = Column(Integer, default=0)
    proposals_count = Column(Integer, default=0)
    favorites_count = Column(Integer, default=0)
    
    # Proje tamamlama bilgileri
    budget = Column(Float, nullable=True)  # Gerçekleşen bütçe
    rating = Column(Float, nullable=True)  # Müşteri değerlendirmesi
    client_review = Column(Text, nullable=True)  # Müşteri yorumu
    skills_used = Column(Text, nullable=True)  # JSON string - kullanılan yetenekler
    
    # Dosya ekleri
    attachments = Column(Text, nullable=True)  # JSON string
    
    # SEO ve arama
    tags = Column(Text, nullable=True)  # JSON string
    search_keywords = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    published_at = Column(DateTime, nullable=True)
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    
    # Relationships
    client = relationship("User", foreign_keys=[client_id], back_populates="projects")
    assigned_freelancer = relationship("User", foreign_keys=[assigned_freelancer_id], back_populates=None)
    category = relationship("Category", back_populates="projects")
    proposals = relationship("Proposal", back_populates="project")
    skills = relationship("Skill", secondary="project_skills", back_populates="projects")
    
    def __repr__(self):
        return f"<Project(id={self.id}, title='{self.title}', status='{self.status}')>"
    
    @property
    def is_open(self):
        return self.status == ProjectStatus.OPEN
    
    @property
    def is_completed(self):
        return self.status == ProjectStatus.COMPLETED
    
    @property
    def is_expired(self):
        if self.expires_at:
            from datetime import datetime
            return datetime.utcnow() > self.expires_at
        return False
    
    @property
    def budget_range(self):
        if self.budget_min and self.budget_max:
            return f"${self.budget_min} - ${self.budget_max}"
        elif self.budget_min:
            return f"${self.budget_min}+"
        elif self.budget_max:
            return f"Up to ${self.budget_max}"
        return "Not specified"
    
    @property
    def hourly_rate_range(self):
        if self.hourly_rate_min and self.hourly_rate_max:
            return f"${self.hourly_rate_min}/hr - ${self.hourly_rate_max}/hr"
        elif self.hourly_rate_min:
            return f"${self.hourly_rate_min}/hr+"
        elif self.hourly_rate_max:
            return f"Up to ${self.hourly_rate_max}/hr"
        return "Not specified" 