import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.core.database import Base, engine, get_db
from app.models import User, Project, Category, Skill
from sqlalchemy.orm import Session
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def create_tables():
    Base.metadata.create_all(bind=engine)
    print("✅ Tablolar oluşturuldu.")

def seed_data():
    db: Session = next(get_db())
    # Kategoriler
    categories = [
        {"name": "Yazılım Geliştirme", "description": "Yazılım projeleri", "slug": "yazilim-gelistirme"},
        {"name": "Mobil Uygulama", "description": "Mobil uygulama projeleri", "slug": "mobil-uygulama"},
        {"name": "Grafik Tasarımı", "description": "Grafik ve tasarım projeleri", "slug": "grafik-tasarimi"},
    ]
    for cat in categories:
        if not db.query(Category).filter_by(name=cat["name"]).first():
            db.add(Category(**cat))
    db.commit()
    print("✅ Kategoriler eklendi.")

    # Skill'ler
    skills = [
        {"name": "Python", "category": "Backend", "description": "Python programlama dili"},
        {"name": "Flutter", "category": "Mobil", "description": "Flutter ile mobil uygulama geliştirme"},
        {"name": "Adobe Photoshop", "category": "Tasarım", "description": "Grafik tasarım için Photoshop"},
    ]
    for skill in skills:
        if not db.query(Skill).filter_by(name=skill["name"]).first():
            db.add(Skill(**skill))
    db.commit()
    print("✅ Skill'ler eklendi.")

    # Kullanıcı
    if not db.query(User).filter(User.email=="admin@freelancer.com").first():
        admin = User(
            email="admin@freelancer.com",
            full_name="Admin User",
            hashed_password=pwd_context.hash("admin123"),
            user_type="admin",
            is_verified=True,
            status="active"
        )
        db.add(admin)
        db.commit()
        print("✅ Admin kullanıcı eklendi.")
    admin = db.query(User).filter(User.email=="admin@freelancer.com").first()

    # Kategori id'leri
    yazilim = db.query(Category).filter_by(name="Yazılım Geliştirme").first()
    mobil = db.query(Category).filter_by(name="Mobil Uygulama").first()
    grafik = db.query(Category).filter_by(name="Grafik Tasarımı").first()

    # Projeler
    projects = [
        {
            "title": "AI Destekli Web Platform",
            "description": "Yapay zeka destekli freelancer platformu.",
            "budget_min": 1000,
            "budget_max": 5000,
            "difficulty_level": "medium",
            "client_id": admin.id,
            "category_id": yazilim.id if yazilim else 1,
            "is_featured": True,
            "status": "open"
        },
        {
            "title": "Mobil Sağlık Takip Uygulaması",
            "description": "Kullanıcıların sağlık verilerini takip edebileceği modern bir mobil uygulama.",
            "budget_min": 2000,
            "budget_max": 7000,
            "difficulty_level": "hard",
            "client_id": admin.id,
            "category_id": mobil.id if mobil else 2,
            "is_featured": False,
            "status": "open"
        },
        {
            "title": "Kurumsal Kimlik ve Logo Tasarımı",
            "description": "Bir startup için kurumsal kimlik ve logo tasarımı yapılacak.",
            "budget_min": 500,
            "budget_max": 2500,
            "difficulty_level": "easy",
            "client_id": admin.id,
            "category_id": grafik.id if grafik else 3,
            "is_featured": False,
            "status": "open"
        }
    ]
    for proj in projects:
        if not db.query(Project).filter_by(title=proj["title"]).first():
            db.add(Project(**proj))
    db.commit()
    print("✅ Örnek projeler eklendi.")
    db.close()

if __name__ == "__main__":
    create_tables()
    seed_data()
    print("🚀 Veritabanı hazır!") 