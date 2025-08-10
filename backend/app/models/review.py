from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, Float, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Review(Base):
    """Değerlendirme modeli"""
    __tablename__ = "reviews"
    
    id = Column(Integer, primary_key=True, index=True)
    reviewer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    reviewee_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=True)
    
    # Değerlendirme detayları
    rating = Column(Float, nullable=False)  # 1-5 arası
    comment = Column(Text, nullable=True)
    
    # Kategorik değerlendirmeler
    communication_rating = Column(Float, nullable=True)
    quality_rating = Column(Float, nullable=True)
    value_rating = Column(Float, nullable=True)
    on_time_rating = Column(Float, nullable=True)
    on_budget_rating = Column(Float, nullable=True)
    
    # Durum
    is_verified = Column(Boolean, default=False)
    is_public = Column(Boolean, default=True)
    
    # Zaman bilgileri
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    reviewer = relationship("User", foreign_keys=[reviewer_id], back_populates="reviews_given")
    reviewee = relationship("User", foreign_keys=[reviewee_id], back_populates="reviews_received")
    project = relationship("Project")
    
    def __repr__(self):
        return f"<Review(id={self.id}, reviewer_id={self.reviewer_id}, reviewee_id={self.reviewee_id})>"
    
    @property
    def average_rating(self):
        """Ortalama değerlendirme puanı"""
        ratings = [
            self.communication_rating,
            self.quality_rating,
            self.value_rating,
            self.on_time_rating,
            self.on_budget_rating
        ]
        valid_ratings = [r for r in ratings if r is not None]
        return sum(valid_ratings) / len(valid_ratings) if valid_ratings else self.rating 