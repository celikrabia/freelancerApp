from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, Float, JSON, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Portfolio(Base):
    """Portföy modeli"""
    __tablename__ = "portfolios"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, unique=True)
    
    # Temel bilgiler
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    bio = Column(Text, nullable=True)
    location = Column(String(100), nullable=True)
    
    # Profesyonel bilgiler
    skills = Column(JSON, nullable=True)  # ["Python", "React", "Node.js"]
    experience_years = Column(Integer, default=0)
    hourly_rate = Column(Float, default=0.0)
    
    # Dosyalar
    cv_url = Column(String(500), nullable=True)
    avatar_url = Column(String(500), nullable=True)
    
    # Detaylı bilgiler (JSON formatında)
    education = Column(JSON, nullable=True)  # Eğitim geçmişi
    work_experience = Column(JSON, nullable=True)  # İş deneyimi
    certifications = Column(JSON, nullable=True)  # Sertifikalar
    languages = Column(JSON, nullable=True)  # Dil bilgileri
    social_links = Column(JSON, nullable=True)  # Sosyal medya linkleri
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="portfolio")
    
    def __repr__(self):
        return f"<Portfolio(id={self.id}, user_id={self.user_id}, title='{self.title}')>"
    
    @property
    def is_complete(self):
        """Portföyün tamamlanma durumu"""
        required_fields = [self.title, self.description, self.skills]
        return all(field is not None and field != "" for field in required_fields)
    
    @property
    def completion_percentage(self):
        """Portföyün tamamlanma yüzdesi"""
        fields = [
            self.title, self.description, self.bio, self.location,
            self.skills, self.experience_years, self.hourly_rate,
            self.cv_url, self.avatar_url, self.education,
            self.work_experience, self.certifications, self.languages
        ]
        completed = sum(1 for field in fields if field is not None and field != "")
        return round((completed / len(fields)) * 100, 1) 