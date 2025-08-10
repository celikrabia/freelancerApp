from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class PricingConfig(BaseModel):
    platform_fee_percentage: float
    payment_processing_fee: float
    minimum_withdrawal: float
    escrow_fee_percentage: float
    premium_membership_fee: float
    featured_project_fee: float
    urgent_project_fee: float


class ProjectPricing(BaseModel):
    project_id: int
    project_title: str
    budget: float
    platform_fee: float
    payment_processing_fee: float
    total_fees: float
    freelancer_receives: float
    client_pays: float


class ProposalPricing(BaseModel):
    proposal_id: int
    project_title: str
    bid_amount: float
    platform_fee: float
    payment_processing_fee: float
    total_fees: float
    freelancer_receives: float
    client_pays: float


class PaymentCreate(BaseModel):
    project_id: int
    amount: float
    payment_type: str = "escrow"


class PaymentResponse(BaseModel):
    id: int
    user_id: int
    project_id: int
    amount: float
    fee_amount: float
    total_amount: float
    payment_type: str
    status: str
    created_at: datetime
    released_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class EarningsResponse(BaseModel):
    user_id: int
    total_earnings: float
    total_fees: float
    net_earnings: float
    payment_count: int 