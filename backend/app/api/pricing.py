from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.core.database import get_db
from app.models.user import User
from app.models.project import Project
from app.models.proposal import Proposal
from app.models.payment import Payment
from app.schemas.pricing import PricingConfig, ProjectPricing, ProposalPricing, PaymentCreate
from app.api.auth import get_current_user

router = APIRouter(prefix="/pricing", tags=["Pricing"])


@router.get("/config", response_model=PricingConfig)
async def get_pricing_config():
    """Platform fiyatlandırma konfigürasyonunu getir"""
    return PricingConfig(
        platform_fee_percentage=10.0,  # %10 platform komisyonu
        payment_processing_fee=2.9,    # %2.9 ödeme işleme ücreti
        minimum_withdrawal=50.0,       # Minimum çekim tutarı
        escrow_fee_percentage=5.0,     # %5 escrow ücreti
        premium_membership_fee=29.99,  # Aylık premium üyelik
        featured_project_fee=19.99,    # Öne çıkan proje ücreti
        urgent_project_fee=9.99        # Acil proje ücreti
    )


@router.post("/project/{project_id}/calculate", response_model=ProjectPricing)
async def calculate_project_pricing(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Proje fiyatlandırmasını hesapla"""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Platform komisyonu hesapla
    platform_fee = project.budget * 0.10  # %10
    payment_fee = project.budget * 0.029  # %2.9
    total_fees = platform_fee + payment_fee
    freelancer_receives = project.budget - total_fees
    
    return ProjectPricing(
        project_id=project.id,
        project_title=project.title,
        budget=project.budget,
        platform_fee=platform_fee,
        payment_processing_fee=payment_fee,
        total_fees=total_fees,
        freelancer_receives=freelancer_receives,
        client_pays=project.budget
    )


@router.post("/proposal/{proposal_id}/calculate", response_model=ProposalPricing)
async def calculate_proposal_pricing(
    proposal_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Teklif fiyatlandırmasını hesapla"""
    proposal = db.query(Proposal).filter(Proposal.id == proposal_id).first()
    if not proposal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Proposal not found"
        )
    
    # Platform komisyonu hesapla
    platform_fee = proposal.bid_amount * 0.10  # %10
    payment_fee = proposal.bid_amount * 0.029  # %2.9
    total_fees = platform_fee + payment_fee
    freelancer_receives = proposal.bid_amount - total_fees
    
    return ProposalPricing(
        proposal_id=proposal.id,
        project_title=proposal.project.title,
        bid_amount=proposal.bid_amount,
        platform_fee=platform_fee,
        payment_processing_fee=payment_fee,
        total_fees=total_fees,
        freelancer_receives=freelancer_receives,
        client_pays=proposal.bid_amount
    )


@router.post("/payment/escrow", response_model=dict)
async def create_escrow_payment(
    payment_data: PaymentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Escrow ödeme oluştur"""
    project = db.query(Project).filter(Project.id == payment_data.project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Sadece proje sahibi ödeme yapabilir
    if project.client_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only project owner can make payments"
        )
    
    # Escrow ücreti hesapla
    escrow_fee = payment_data.amount * 0.05  # %5
    total_amount = payment_data.amount + escrow_fee
    
    # Ödeme kaydı oluştur
    db_payment = Payment(
        user_id=current_user.id,
        project_id=payment_data.project_id,
        amount=payment_data.amount,
        fee_amount=escrow_fee,
        total_amount=total_amount,
        payment_type="escrow",
        status="pending"
    )
    
    db.add(db_payment)
    db.commit()
    db.refresh(db_payment)
    
    return {
        "payment_id": db_payment.id,
        "amount": payment_data.amount,
        "escrow_fee": escrow_fee,
        "total_amount": total_amount,
        "status": "pending"
    }


@router.post("/payment/release/{payment_id}")
async def release_escrow_payment(
    payment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Escrow ödemeyi serbest bırak"""
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )
    
    project = db.query(Project).filter(Project.id == payment.project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Sadece proje sahibi ödemeyi serbest bırakabilir
    if project.client_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only project owner can release payments"
        )
    
    # Ödeme durumunu güncelle
    payment.status = "released"
    payment.released_at = datetime.utcnow()
    
    # Freelancer'ın kazancını güncelle
    proposal = db.query(Proposal).filter(
        (Proposal.project_id == payment.project_id) & 
        (Proposal.status == "accepted")
    ).first()
    
    if proposal:
        freelancer = db.query(User).filter(User.id == proposal.freelancer_id).first()
        if freelancer:
            freelancer.total_earnings += payment.amount - payment.fee_amount
    
    db.commit()
    
    return {"message": "Payment released successfully"}


@router.get("/earnings/{user_id}")
async def get_user_earnings(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Kullanıcının kazançlarını getir"""
    if current_user.id != user_id and not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Ödemeleri getir
    payments = db.query(Payment).filter(
        (Payment.user_id == user_id) & (Payment.status == "released")
    ).all()
    
    total_earnings = sum(payment.amount - payment.fee_amount for payment in payments)
    total_fees = sum(payment.fee_amount for payment in payments)
    
    return {
        "user_id": user_id,
        "total_earnings": total_earnings,
        "total_fees": total_fees,
        "net_earnings": total_earnings,
        "payment_count": len(payments)
    } 