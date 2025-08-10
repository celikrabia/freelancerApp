from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_, desc
from datetime import datetime, timedelta
from typing import List, Optional
import json

from ..core.database import get_db
from ..models.user import User
from ..models.project import Project
from ..models.proposal import Proposal
from ..models.review import Review
from ..models.message import Message
from ..api.auth import get_current_user

router = APIRouter()

# Admin yetkisi kontrolü
def check_admin_permission(current_user: User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Admin yetkisi gerekli")
    return current_user

# Kullanıcı Yönetimi
@router.get("/users")
async def get_all_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    search: Optional[str] = None,
    user_type: Optional[str] = None,
    status: Optional[str] = None,
    current_user: User = Depends(check_admin_permission),
    db: Session = Depends(get_db)
):
    """Tüm kullanıcıları getir (admin)"""
    
    query = db.query(User)
    
    # Arama filtresi
    if search:
        query = query.filter(
            or_(
                User.full_name.ilike(f"%{search}%"),
                User.email.ilike(f"%{search}%")
            )
        )
    
    # Kullanıcı türü filtresi
    if user_type and user_type != "all":
        query = query.filter(User.user_type == user_type)
    
    # Durum filtresi
    if status == "active":
        query = query.filter(User.is_active == True)
    elif status == "inactive":
        query = query.filter(User.is_active == False)
    
    # Toplam sayı
    total = query.count()
    
    # Sayfalama
    users = query.offset(skip).limit(limit).all()
    
    # Kullanıcı istatistiklerini hesapla
    user_stats = []
    for user in users:
        if user.user_type == "freelancer":
            total_projects = db.query(Project).filter(
                and_(
                    Project.freelancer_id == user.id,
                    Project.status == "completed"
                )
            ).count()
            
            total_earnings = db.query(func.sum(Project.budget)).filter(
                and_(
                    Project.freelancer_id == user.id,
                    Project.status == "completed"
                )
            ).scalar() or 0
        else:
            total_projects = db.query(Project).filter(
                Project.client_id == user.id
            ).count()
            total_earnings = 0
        
        user_stats.append({
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "user_type": user.user_type,
            "is_verified": user.is_verified,
            "is_active": user.is_active,
            "created_at": user.created_at.isoformat(),
            "last_login": user.last_login.isoformat() if user.last_login else None,
            "total_projects": total_projects,
            "total_earnings": float(total_earnings)
        })
    
    return {
        "users": user_stats,
        "total": total,
        "skip": skip,
        "limit": limit
    }

@router.put("/users/{user_id}/activate")
async def activate_user(
    user_id: int,
    current_user: User = Depends(check_admin_permission),
    db: Session = Depends(get_db)
):
    """Kullanıcıyı aktifleştir"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı")
    
    user.is_active = True
    db.commit()
    return {"message": "Kullanıcı aktifleştirildi"}

@router.put("/users/{user_id}/deactivate")
async def deactivate_user(
    user_id: int,
    current_user: User = Depends(check_admin_permission),
    db: Session = Depends(get_db)
):
    """Kullanıcıyı pasifleştir"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı")
    
    user.is_active = False
    db.commit()
    return {"message": "Kullanıcı pasifleştirildi"}

@router.put("/users/{user_id}/verify")
async def verify_user(
    user_id: int,
    current_user: User = Depends(check_admin_permission),
    db: Session = Depends(get_db)
):
    """Kullanıcıyı doğrula"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı")
    
    user.is_verified = True
    db.commit()
    return {"message": "Kullanıcı doğrulandı"}

@router.put("/users/{user_id}/unverify")
async def unverify_user(
    user_id: int,
    current_user: User = Depends(check_admin_permission),
    db: Session = Depends(get_db)
):
    """Kullanıcı doğrulamasını kaldır"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı")
    
    user.is_verified = False
    db.commit()
    return {"message": "Kullanıcı doğrulaması kaldırıldı"}

@router.put("/users/bulk/{action}")
async def bulk_user_action(
    action: str,
    user_ids: List[int],
    current_user: User = Depends(check_admin_permission),
    db: Session = Depends(get_db)
):
    """Toplu kullanıcı işlemleri"""
    users = db.query(User).filter(User.id.in_(user_ids)).all()
    
    if action == "activate":
        for user in users:
            user.is_active = True
    elif action == "deactivate":
        for user in users:
            user.is_active = False
    elif action == "verify":
        for user in users:
            user.is_verified = True
    elif action == "unverify":
        for user in users:
            user.is_verified = False
    else:
        raise HTTPException(status_code=400, detail="Geçersiz işlem")
    
    db.commit()
    return {"message": f"{len(users)} kullanıcı için {action} işlemi tamamlandı"}

# Proje Yönetimi
@router.get("/projects")
async def get_all_projects(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    status: Optional[str] = None,
    category: Optional[str] = None,
    current_user: User = Depends(check_admin_permission),
    db: Session = Depends(get_db)
):
    """Tüm projeleri getir (admin)"""
    
    query = db.query(Project)
    
    if status and status != "all":
        query = query.filter(Project.status == status)
    
    if category and category != "all":
        query = query.filter(Project.category == category)
    
    total = query.count()
    projects = query.offset(skip).limit(limit).all()
    
    project_data = []
    for project in projects:
        client = db.query(User).filter(User.id == project.client_id).first()
        freelancer = None
        if project.freelancer_id:
            freelancer = db.query(User).filter(User.id == project.freelancer_id).first()
        
        project_data.append({
            "id": project.id,
            "title": project.title,
            "description": project.description,
            "budget": float(project.budget),
            "status": project.status,
            "category": project.category,
            "created_at": project.created_at.isoformat(),
            "client_name": client.full_name if client else "Bilinmiyor",
            "freelancer_name": freelancer.full_name if freelancer else None,
            "proposal_count": db.query(Proposal).filter(Proposal.project_id == project.id).count()
        })
    
    return {
        "projects": project_data,
        "total": total,
        "skip": skip,
        "limit": limit
    }

@router.put("/projects/{project_id}/approve")
async def approve_project(
    project_id: int,
    current_user: User = Depends(check_admin_permission),
    db: Session = Depends(get_db)
):
    """Projeyi onayla"""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Proje bulunamadı")
    
    project.status = "approved"
    db.commit()
    return {"message": "Proje onaylandı"}

@router.put("/projects/{project_id}/reject")
async def reject_project(
    project_id: int,
    current_user: User = Depends(check_admin_permission),
    db: Session = Depends(get_db)
):
    """Projeyi reddet"""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Proje bulunamadı")
    
    project.status = "rejected"
    db.commit()
    return {"message": "Proje reddedildi"}

# İstatistikler
@router.get("/stats")
async def get_admin_stats(
    current_user: User = Depends(check_admin_permission),
    db: Session = Depends(get_db)
):
    """Admin dashboard istatistikleri"""
    
    # Kullanıcı istatistikleri
    total_users = db.query(User).count()
    total_freelancers = db.query(User).filter(User.user_type == "freelancer").count()
    total_clients = db.query(User).filter(User.user_type == "client").count()
    verified_users = db.query(User).filter(User.is_verified == True).count()
    
    # Proje istatistikleri
    total_projects = db.query(Project).count()
    active_projects = db.query(Project).filter(Project.status.in_(["open", "in_progress"])).count()
    completed_projects = db.query(Project).filter(Project.status == "completed").count()
    
    # Gelir istatistikleri
    total_revenue = db.query(func.sum(Project.budget)).filter(Project.status == "completed").scalar() or 0
    today_revenue = db.query(func.sum(Project.budget)).filter(
        and_(
            Project.status == "completed",
            Project.updated_at >= datetime.now().date()
        )
    ).scalar() or 0
    
    # Teklif istatistikleri
    total_proposals = db.query(Proposal).count()
    pending_proposals = db.query(Proposal).filter(Proposal.status == "pending").count()
    
    # Son 7 günlük aktivite
    week_ago = datetime.now() - timedelta(days=7)
    new_users_week = db.query(User).filter(User.created_at >= week_ago).count()
    new_projects_week = db.query(Project).filter(Project.created_at >= week_ago).count()
    
    return {
        "users": {
            "total": total_users,
            "freelancers": total_freelancers,
            "clients": total_clients,
            "verified": verified_users,
            "new_this_week": new_users_week
        },
        "projects": {
            "total": total_projects,
            "active": active_projects,
            "completed": completed_projects,
            "new_this_week": new_projects_week
        },
        "revenue": {
            "total": float(total_revenue),
            "today": float(today_revenue)
        },
        "proposals": {
            "total": total_proposals,
            "pending": pending_proposals
        }
    }

# Sistem Durumu
@router.get("/system/health")
async def get_system_health(
    current_user: User = Depends(check_admin_permission),
    db: Session = Depends(get_db)
):
    """Sistem sağlık durumu"""
    
    try:
        # Veritabanı bağlantısını test et
        db.execute("SELECT 1")
        db_status = "healthy"
    except:
        db_status = "unhealthy"
    
    # Son aktivite zamanları
    last_user_activity = db.query(User.last_login).order_by(desc(User.last_login)).first()
    last_project_activity = db.query(Project.updated_at).order_by(desc(Project.updated_at)).first()
    
    return {
        "database": db_status,
        "api": "healthy",
        "last_user_activity": last_user_activity[0].isoformat() if last_user_activity[0] else None,
        "last_project_activity": last_project_activity[0].isoformat() if last_project_activity[0] else None,
        "timestamp": datetime.now().isoformat()
    }

# Log Yönetimi
@router.get("/logs")
async def get_system_logs(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    level: Optional[str] = None,
    current_user: User = Depends(check_admin_permission),
    db: Session = Depends(get_db)
):
    """Sistem loglarını getir"""
    
    # Bu örnek için basit log simülasyonu
    logs = [
        {
            "timestamp": datetime.now().isoformat(),
            "level": "INFO",
            "message": "Admin paneli erişimi",
            "user": current_user.email
        },
        {
            "timestamp": (datetime.now() - timedelta(minutes=5)).isoformat(),
            "level": "WARNING",
            "message": "Yüksek CPU kullanımı",
            "user": "system"
        }
    ]
    
    return {
        "logs": logs,
        "total": len(logs),
        "skip": skip,
        "limit": limit
    } 