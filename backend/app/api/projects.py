from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from app.core.database import get_db
from app.models.user import User
from app.models.project import Project
from app.models.category import Category
from app.models.skill import Skill
from app.models.proposal import Proposal
from app.api.auth import get_current_user
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectResponse, ProjectList
from app.ai.project_expander import ProjectExpander
from app.ai.fraud_detector import FraudDetector

router = APIRouter(prefix="/projects", tags=["Projects"])
project_expander = ProjectExpander()
fraud_detector = FraudDetector()


@router.post("/", response_model=ProjectResponse)
async def create_project(
    project_data: ProjectCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Yeni proje oluştur"""
    if current_user.user_type != "client":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only clients can create projects"
        )
    
    # Dolandırıcılık kontrolü - geçici olarak devre dışı
    # fraud_check = await fraud_detector.analyze_project_legitimacy(project_data.dict())
    # if fraud_check.get("legitimacy_score", 1.0) < 0.5:
    #     raise HTTPException(
    #         status_code=status.HTTP_400_BAD_REQUEST,
    #         detail="Project content flagged for review"
    #     )
    
    # Kategori kontrolü
    category = None
    if project_data.category_id:
        category = db.query(Category).filter(Category.id == project_data.category_id).first()
        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Category not found"
            )
    
    # Proje oluştur
    db_project = Project(
        title=project_data.title,
        description=project_data.description,
        budget_min=project_data.budget_min,
        budget_max=project_data.budget_max,
        difficulty_level=project_data.difficulty_level,
        client_id=current_user.id,
        category_id=category.id if category else None,
        deadline=project_data.deadline,
        is_featured=project_data.is_featured,
        status="open"  # Projeyi açık olarak oluştur
    )
    
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    
    # AI ile proje detaylandırma - geçici olarak devre dışı
    # try:
    #     expanded_project = await project_expander.expand_project(db_project)
    #     if expanded_project:
    #         db_project.ai_generated_description = expanded_project.get("expanded_description")
    #         db_project.ai_suggested_skills = expanded_project.get("suggested_skills")
    #         db.commit()
    # except Exception as e:
    #     # AI hatası proje oluşturmayı engellemez
    #     pass
    
    return ProjectResponse(
        id=db_project.id,
        title=db_project.title,
        description=db_project.description,
        budget_min=db_project.budget_min,
        budget_max=db_project.budget_max,
        difficulty_level=db_project.difficulty_level,
        client_id=db_project.client_id,
        category_id=db_project.category_id,
        deadline=db_project.deadline,
        is_featured=db_project.is_featured,
        status=db_project.status,
        created_at=db_project.created_at
    )


@router.get("/", response_model=dict)
async def get_projects(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    category_id: Optional[int] = None,
    difficulty_level: Optional[str] = None,
    budget_min: Optional[float] = None,
    budget_max: Optional[float] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Projeleri listele (pagination ve toplam sayıyla birlikte)"""
    query = db.query(Project).filter(Project.status == "open")
    # Filtreler
    if category_id:
        query = query.filter(Project.category_id == category_id)
    if difficulty_level:
        query = query.filter(Project.difficulty_level == difficulty_level)
    if budget_min:
        query = query.filter(Project.budget_max >= budget_min)
    if budget_max:
        query = query.filter(Project.budget_min <= budget_max)
    if search:
        query = query.filter(
            Project.title.contains(search) | Project.description.contains(search)
        )
    # Sıralama
    query = query.order_by(Project.is_featured.desc(), Project.created_at.desc())
    total = query.count()
    projects = query.offset(skip).limit(limit).all()
    # Client bilgilerini al
    project_data = []
    for project in projects:
        client = db.query(User).filter(User.id == project.client_id).first()
        category = None
        if project.category_id:
            category = db.query(Category).filter(Category.id == project.category_id).first()
        
        project_data.append({
            "id": project.id,
            "title": project.title,
            "description": project.description,
            "budget_min": project.budget_min,
            "budget_max": project.budget_max,
            "difficulty_level": project.difficulty_level,
            "client_id": project.client_id,
            "client_name": client.full_name if client else "Bilinmiyor",
            "category_id": project.category_id,
            "category_name": category.name if category else None,
            "deadline": project.deadline,
            "is_featured": project.is_featured,
            "status": project.status,
            "created_at": project.created_at
        })
    
    return {
        "projects": project_data,
        "total": total
    }


@router.get("/{project_id}")
async def get_project(project_id: int, db: Session = Depends(get_db)):
    """Proje detaylarını getir"""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Client bilgisini al
    client = db.query(User).filter(User.id == project.client_id).first()
    
    # Kategori bilgisini al
    category = None
    if project.category_id:
        category = db.query(Category).filter(Category.id == project.category_id).first()
    
    return {
        "id": project.id,
        "title": project.title,
        "description": project.description,
        "budget_min": project.budget_min,
        "budget_max": project.budget_max,
        "difficulty_level": project.difficulty_level,
        "category_id": project.category_id,
        "category_name": category.name if category else None,
        "deadline": project.deadline,
        "is_featured": project.is_featured,
        "status": project.status,
        "created_at": project.created_at,
        "client": {
            "id": client.id,
            "full_name": client.full_name,
            "email": client.email,
            "location": client.location,
            "rating": client.rating,
            "total_projects": db.query(Project).filter(Project.client_id == client.id).count()
        },
        "skills_required": project.ai_suggested_skills or []
    }


@router.put("/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: int,
    project_data: ProjectUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Proje güncelle"""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    if project.client_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this project"
        )
    
    # Güncelleme
    update_data = project_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(project, field, value)
    
    db.commit()
    db.refresh(project)
    
    return ProjectResponse(
        id=project.id,
        title=project.title,
        description=project.description,
        budget_min=project.budget_min,
        budget_max=project.budget_max,
        difficulty_level=project.difficulty_level,
        client_id=project.client_id,
        category_id=project.category_id,
        deadline=project.deadline,
        is_featured=project.is_featured,
        status=project.status,
        created_at=project.created_at
    )


@router.delete("/{project_id}")
async def delete_project(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Proje sil"""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    if project.client_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this project"
        )
    
    db.delete(project)
    db.commit()
    
    return {"message": "Project deleted successfully"}


@router.get("/categories/", response_model=List[dict])
async def get_categories(db: Session = Depends(get_db)):
    """Kategorileri listele"""
    categories = db.query(Category).filter(Category.is_active == True).all()
    return [
        {
            "id": category.id,
            "name": category.name,
            "description": category.description,
            "icon": category.icon,
            "color": category.color,
            "project_count": category.project_count
        }
        for category in categories
    ]


@router.get("/skills/", response_model=List[dict])
async def get_skills(
    category: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Becerileri listele"""
    query = db.query(Skill).filter(Skill.is_active == True)
    
    if category:
        query = query.filter(Skill.category == category)
    
    if search:
        query = query.filter(Skill.name.contains(search))
    
    skills = query.order_by(Skill.usage_count.desc()).limit(50).all()
    
    return [
        {
            "id": skill.id,
            "name": skill.name,
            "category": skill.category,
            "usage_count": skill.usage_count,
            "is_popular": skill.is_popular
        }
        for skill in skills
    ] 


@router.get("/{project_id}/proposals")
async def get_project_proposals(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Proje tekliflerini getir"""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Sadece proje sahibi veya teklif veren freelancer teklifleri görebilir
    proposals = db.query(Proposal).filter(Proposal.project_id == project_id)
    
    if current_user.user_type == "client" and project.client_id == current_user.id:
        # Client tüm teklifleri görebilir
        pass
    elif current_user.user_type == "freelancer":
        # Freelancer sadece kendi teklifini görebilir
        proposals = proposals.filter(Proposal.freelancer_id == current_user.id)
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view proposals"
        )
    
    proposals = proposals.all()
    
    result = []
    for proposal in proposals:
        freelancer = db.query(User).filter(User.id == proposal.freelancer_id).first()
        result.append({
            "id": proposal.id,
            "freelancer": {
                "id": freelancer.id,
                "full_name": freelancer.full_name,
                "email": freelancer.email,
                "location": freelancer.location,
                "rating": freelancer.rating,
                "hourly_rate": freelancer.hourly_rate
            },
            "proposal_text": proposal.description,
            "bid_amount": proposal.amount,
            "estimated_days": proposal.delivery_time,
            "created_at": proposal.created_at,
            "status": proposal.status
        })
    
    return result


@router.post("/{project_id}/proposals")
async def create_proposal(
    project_id: int,
    proposal_data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Proje için teklif oluştur"""
    if current_user.user_type != "freelancer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only freelancers can submit proposals"
        )
    
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    if project.status != "open":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Project is not open for proposals"
        )
    
    # Daha önce teklif verilmiş mi kontrol et
    existing_proposal = db.query(Proposal).filter(
        Proposal.project_id == project_id,
        Proposal.freelancer_id == current_user.id
    ).first()
    
    if existing_proposal:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already submitted a proposal for this project"
        )
    
    # Teklif oluştur
    db_proposal = Proposal(
        project_id=project_id,
        freelancer_id=current_user.id,
        description=proposal_data["proposal_text"],
        amount=proposal_data["bid_amount"],
        delivery_time=proposal_data["estimated_days"],
        status="pending"
    )
    
    db.add(db_proposal)
    db.commit()
    db.refresh(db_proposal)
    
    return {
        "id": db_proposal.id,
        "message": "Proposal submitted successfully"
    } 