from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, Float, Enum, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base


class ProposalStatus(str, enum.Enum):
    """Teklif durumları"""
    PENDING = "pending"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    WITHDRAWN = "withdrawn"


class Proposal(Base):
    """Teklif modeli"""
    __tablename__ = "proposals"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    freelancer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Teklif detayları
    amount = Column(Float, nullable=False)
    delivery_time = Column(Integer, nullable=True)  # Gün cinsinden
    description = Column(Text, nullable=False)
    
    # AI destekli alanlar
    ai_generated_proposal = Column(Text, nullable=True)
    ai_optimized_description = Column(Text, nullable=True)
    
    # Durum
    status = Column(Enum(ProposalStatus), default=ProposalStatus.PENDING)
    is_featured = Column(Boolean, default=False)
    
    # Zaman bilgileri
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    accepted_at = Column(DateTime, nullable=True)
    rejected_at = Column(DateTime, nullable=True)
    
    # Relationships
    project = relationship("Project", back_populates="proposals")
    freelancer = relationship("User", back_populates="proposals")
    
    def __repr__(self):
        return f"<Proposal(id={self.id}, project_id={self.project_id}, freelancer_id={self.freelancer_id})>"
    
    @property
    def is_pending(self):
        return self.status == ProposalStatus.PENDING
    
    @property
    def is_accepted(self):
        return self.status == ProposalStatus.ACCEPTED
    
    @property
    def is_rejected(self):
        return self.status == ProposalStatus.REJECTED 