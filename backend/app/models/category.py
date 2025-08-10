from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Category(Base):
    """Kategori modeli"""
    __tablename__ = "categories"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    
    # SEO ve arama
    slug = Column(String(100), unique=True, nullable=True)
    meta_title = Column(String(200), nullable=True)
    meta_description = Column(Text, nullable=True)
    search_keywords = Column(Text, nullable=True)
    
    # Görsel
    icon = Column(String(50), nullable=True)  # CSS class veya icon name
    color = Column(String(7), nullable=True)  # Hex color code
    
    # İstatistikler
    project_count = Column(Integer, default=0)
    freelancer_count = Column(Integer, default=0)
    
    # Durum
    is_active = Column(Boolean, default=True)
    is_featured = Column(Boolean, default=False)
    
    # Sıralama
    sort_order = Column(Integer, default=0)
    
    # Zaman bilgileri
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    projects = relationship("Project", back_populates="category")
    
    def __repr__(self):
        return f"<Category(id={self.id}, name='{self.name}')>"
    
    @property
    def display_name(self):
        return self.name.title() 