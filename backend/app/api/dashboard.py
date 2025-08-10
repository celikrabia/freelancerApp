from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from datetime import datetime, timedelta
from typing import List, Optional

from ..core.database import get_db
from ..models.user import User
from ..models.project import Project
from ..models.proposal import Proposal
from ..models.review import Review
from ..api.auth import get_current_user

router = APIRouter()

@router.get("/stats")
async def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Kullanıcının dashboard istatistiklerini getir"""
    
    try:
        if current_user.user_type == "freelancer":
            # Freelancer istatistikleri
            active_projects = db.query(Project).filter(
                and_(
                    Project.freelancer_id == current_user.id,
                    Project.status.in_(["in_progress", "review"])
                )
            ).count()
            
            completed_projects = db.query(Project).filter(
                and_(
                    Project.freelancer_id == current_user.id,
                    Project.status == "completed"
                )
            ).count()
            
            total_projects = db.query(Project).filter(
                Project.freelancer_id == current_user.id
            ).count()
            
            # Toplam kazanç (tamamlanan projelerin toplamı)
            total_earnings = db.query(func.sum(Project.budget)).filter(
                and_(
                    Project.freelancer_id == current_user.id,
                    Project.status == "completed"
                )
            ).scalar() or 0
            
            # Ortalama puan
            avg_rating = db.query(func.avg(Review.rating)).filter(
                Review.reviewee_id == current_user.id
            ).scalar() or 0
            
            # Bekleyen teklifler
            pending_proposals = db.query(Proposal).filter(
                and_(
                    Proposal.freelancer_id == current_user.id,
                    Proposal.status == "pending"
                )
            ).count()
            
        else:
            # Client istatistikleri
            active_projects = db.query(Project).filter(
                and_(
                    Project.client_id == current_user.id,
                    Project.status.in_(["in_progress", "review"])
                )
            ).count()
            
            completed_projects = db.query(Project).filter(
                and_(
                    Project.client_id == current_user.id,
                    Project.status == "completed"
                )
            ).count()
            
            total_projects = db.query(Project).filter(
                Project.client_id == current_user.id
            ).count()
            
            # Client için kazanç 0
            total_earnings = 0
            
            # Client için ortalama puan 0
            avg_rating = 0
            
            # Bekleyen teklifler (client'ın projelerine gelen teklifler)
            pending_proposals = db.query(Proposal).join(Project).filter(
                and_(
                    Project.client_id == current_user.id,
                    Proposal.status == "pending"
                )
            ).count()
        
        return {
            "active_projects": active_projects,
            "completed_projects": completed_projects,
            "total_projects": total_projects,
            "total_earnings": float(total_earnings),
            "average_rating": float(avg_rating),
            "pending_proposals": pending_proposals
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"İstatistikler alınırken hata oluştu: {str(e)}")

@router.get("/activities")
async def get_recent_activities(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    limit: int = 10
):
    """Kullanıcının son aktivitelerini getir"""
    
    try:
        activities = []
        
        if current_user.user_type == "freelancer":
            # Freelancer aktiviteleri
            
            # Yeni teklifler
            recent_proposals = db.query(Proposal).filter(
                Proposal.freelancer_id == current_user.id
            ).order_by(Proposal.created_at.desc()).limit(limit).all()
            
            for proposal in recent_proposals:
                project = db.query(Project).filter(Project.id == proposal.project_id).first()
                if project:
                    activities.append({
                        "id": proposal.id,
                        "type": "proposal",
                        "title": f"Proje teklifi: {project.title}",
                        "description": f"${proposal.bid_amount} teklif verdiniz",
                        "timestamp": proposal.created_at.isoformat(),
                        "project_id": project.id
                    })
            
            # Tamamlanan projeler
            recent_completions = db.query(Project).filter(
                and_(
                    Project.freelancer_id == current_user.id,
                    Project.status == "completed"
                )
            ).order_by(Project.updated_at.desc()).limit(limit).all()
            
            for project in recent_completions:
                activities.append({
                    "id": project.id,
                    "type": "completion",
                    "title": f"Proje tamamlandı: {project.title}",
                    "description": f"${project.budget} kazandınız",
                    "timestamp": project.updated_at.isoformat(),
                    "project_id": project.id
                })
            
            # Yeni değerlendirmeler
            recent_reviews = db.query(Review).filter(
                Review.reviewee_id == current_user.id
            ).order_by(Review.created_at.desc()).limit(limit).all()
            
            for review in recent_reviews:
                project = db.query(Project).filter(Project.id == review.project_id).first()
                if project:
                    activities.append({
                        "id": review.id,
                        "type": "review",
                        "title": f"Yeni değerlendirme: {project.title}",
                        "description": f"{review.rating}/5 puan aldınız",
                        "timestamp": review.created_at.isoformat(),
                        "project_id": project.id
                    })
                    
        else:
            # Client aktiviteleri
            
            # Yeni projeler
            recent_projects = db.query(Project).filter(
                Project.client_id == current_user.id
            ).order_by(Project.created_at.desc()).limit(limit).all()
            
            for project in recent_projects:
                activities.append({
                    "id": project.id,
                    "type": "project",
                    "title": f"Yeni proje oluşturuldu: {project.title}",
                    "description": f"${project.budget} bütçe",
                    "timestamp": project.created_at.isoformat(),
                    "project_id": project.id
                })
            
            # Gelen teklifler
            recent_proposals = db.query(Proposal).join(Project).filter(
                Project.client_id == current_user.id
            ).order_by(Proposal.created_at.desc()).limit(limit).all()
            
            for proposal in recent_proposals:
                project = db.query(Project).filter(Project.id == proposal.project_id).first()
                freelancer = db.query(User).filter(User.id == proposal.freelancer_id).first()
                if project and freelancer:
                    activities.append({
                        "id": proposal.id,
                        "type": "proposal",
                        "title": f"Yeni teklif: {project.title}",
                        "description": f"{freelancer.full_name} ${proposal.bid_amount} teklif verdi",
                        "timestamp": proposal.created_at.isoformat(),
                        "project_id": project.id
                    })
        
        # Aktivite tarihine göre sırala ve limit uygula
        activities.sort(key=lambda x: x["timestamp"], reverse=True)
        activities = activities[:limit]
        
        return activities
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Aktiviteler alınırken hata oluştu: {str(e)}") 