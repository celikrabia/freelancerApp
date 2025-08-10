from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Dict
from app.core.database import get_db
from app.models.user import User
from app.models.project import Project
from app.api.auth import get_current_user
from app.ai.proposal_writer import ProposalWriter

router = APIRouter(prefix="/ai", tags=["AI Services"])
proposal_writer = ProposalWriter()


@router.post("/beautify-proposal")
async def beautify_proposal(
    request_data: Dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Teklif metnini AI ile güzelleştir"""
    try:
        proposal_text = request_data.get("proposal_text", "")
        project_id = request_data.get("project_id")
        
        if not proposal_text:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Proposal text is required"
            )
        
        # Proje bilgilerini al
        project = None
        if project_id:
            project = db.query(Project).filter(Project.id == project_id).first()
        
        # Proje bilgilerini dict'e çevir
        project_dict = {}
        if project:
            project_dict = {
                "id": project.id,
                "title": project.title,
                "description": project.description,
                "budget_min": project.budget_min,
                "budget_max": project.budget_max,
                "difficulty_level": project.difficulty_level,
                "deadline": str(project.deadline) if project.deadline else None,
                "skills_required": project.ai_suggested_skills or []
            }
        
        # AI ile teklifi optimize et
        optimized_text = await proposal_writer.optimize_proposal(proposal_text, project_dict)
        
        return {
            "original_text": proposal_text,
            "optimized_text": optimized_text,
            "improvements": [
                "Daha profesyonel ton",
                "Güçlü call-to-action eklendi",
                "Güven oluşturan ifadeler",
                "Proje odaklı yaklaşım"
            ]
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI processing error: {str(e)}"
        )


@router.post("/beautify-profile")
async def beautify_profile(
    request_data: Dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Profil bio'sunu AI ile güzelleştir"""
    try:
        bio_text = request_data.get("bio_text", "")
        
        if not bio_text:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Bio text is required"
            )
        
        # Kullanıcı bilgilerini hazırla
        user_data = {
            "full_name": current_user.full_name,
            "location": current_user.location or "",
            "skills": current_user.skills or "",
            "experience_years": getattr(current_user, 'experience_years', 0),
            "hourly_rate": getattr(current_user, 'hourly_rate', 0)
        }
        
        # AI ile bio'yu optimize et
        optimized_text = await proposal_writer.optimize_profile_bio(bio_text, user_data)
        
        return {
            "original_text": bio_text,
            "optimized_text": optimized_text,
            "improvements": [
                "Daha profesyonel tanıtım",
                "Kişisel marka vurgusu",
                "Deneyim ve yeteneklerin öne çıkarılması",
                "Güvenilir ve çekici ton"
            ]
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI processing error: {str(e)}"
        )


@router.post("/generate-proposal")
async def generate_proposal(
    request_data: Dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """AI ile otomatik teklif oluştur"""
    try:
        project_id = request_data.get("project_id")
        
        if not project_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Project ID is required"
            )
        
        # Proje bilgilerini al
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Project not found"
            )
        
        # Freelancer bilgilerini hazırla
        freelancer_data = {
            "full_name": current_user.full_name,
            "bio": current_user.bio or "",
            "location": current_user.location or "",
            "hourly_rate": 50,  # Varsayılan değer
            "total_earnings": 0,  # Varsayılan değer
            "rating": 4.5  # Varsayılan değer
        }
        
        # Proje bilgilerini dict'e çevir
        project_dict = {
            "id": project.id,
            "title": project.title,
            "description": project.description,
            "budget_min": project.budget_min,
            "budget_max": project.budget_max,
            "difficulty_level": project.difficulty_level,
            "deadline": str(project.deadline) if project.deadline else None,
            "skills_required": project.ai_suggested_skills or []
        }
        
        # AI ile teklif oluştur
        proposal = await proposal_writer.generate_proposal(project_dict, freelancer_data)
        
        return {
            "proposal": proposal,
            "suggestions": [
                "Teklifi kendi deneyimlerinizle kişiselleştirin",
                "Proje için özel yaklaşımınızı ekleyin",
                "Referanslarınızı belirtin"
            ]
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI processing error: {str(e)}"
        )


@router.post("/suggest-pricing")
async def suggest_pricing(
    request_data: Dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Proje için fiyat önerisi"""
    try:
        project_id = request_data.get("project_id")
        
        if not project_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Project ID is required"
            )
        
        # Proje bilgilerini al
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Project not found"
            )
        
        # Freelancer bilgilerini hazırla
        freelancer_data = {
            "full_name": current_user.full_name,
            "bio": current_user.bio or "",
            "hourly_rate": 50,  # Varsayılan değer
            "total_earnings": 0,  # Varsayılan değer
            "rating": 4.5  # Varsayılan değer
        }
        
        # AI ile fiyat önerisi
        pricing = await proposal_writer.suggest_pricing(project.to_dict(), freelancer_data)
        
        return pricing
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI processing error: {str(e)}"
        ) 