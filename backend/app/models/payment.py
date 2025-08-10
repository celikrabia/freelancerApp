from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, Float, Enum, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base


class PaymentStatus(str, enum.Enum):
    """Ödeme durumları"""
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"
    REFUNDED = "refunded"


class PaymentType(str, enum.Enum):
    """Ödeme türleri"""
    ESCROW = "escrow"
    DIRECT = "direct"
    MILESTONE = "milestone"


class Payment(Base):
    """Ödeme modeli"""
    __tablename__ = "payments"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=True)
    proposal_id = Column(Integer, ForeignKey("proposals.id"), nullable=True)
    
    # Ödeme detayları
    amount = Column(Float, nullable=False)
    currency = Column(String(3), default="USD")
    payment_type = Column(Enum(PaymentType), default=PaymentType.ESCROW)
    status = Column(Enum(PaymentStatus), default=PaymentStatus.PENDING)
    
    # Harici ödeme bilgileri
    external_payment_id = Column(String(100), nullable=True)  # Stripe payment ID
    payment_method = Column(String(50), nullable=True)  # card, bank_transfer, etc.
    
    # Platform komisyonu
    platform_fee = Column(Float, default=0.0)
    net_amount = Column(Float, nullable=False)
    
    # Zaman bilgileri
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime, nullable=True)
    failed_at = Column(DateTime, nullable=True)
    
    # Relationships
    user = relationship("User", back_populates="payments")
    project = relationship("Project")
    proposal = relationship("Proposal")
    
    def __repr__(self):
        return f"<Payment(id={self.id}, amount={self.amount}, status='{self.status}')>"
    
    @property
    def is_completed(self):
        return self.status == PaymentStatus.COMPLETED
    
    @property
    def is_pending(self):
        return self.status == PaymentStatus.PENDING
    
    @property
    def is_failed(self):
        return self.status == PaymentStatus.FAILED 