# 🏗️ AI Freelancer Platform - Mimari Dokümantasyonu

## Genel Mimari

AI Freelancer Platform, modern mikroservis mimarisi kullanarak geliştirilmiş, yapay zeka destekli bir freelancer platformudur.

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │  Admin Panel    │    │   Mobile App    │
│   (Next.js)     │    │   (Next.js)     │    │   (React Native)│
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
                    ┌─────────────▼─────────────┐
                    │      API Gateway          │
                    │      (FastAPI)            │
                    └─────────────┬─────────────┘
                                  │
          ┌───────────────────────┼───────────────────────┐
          │                       │                       │
┌─────────▼─────────┐  ┌─────────▼─────────┐  ┌─────────▼─────────┐
│   AI Services     │  │  Business Logic   │  │   File Storage    │
│   (OpenAI/Gemini) │  │   (Services)      │  │   (S3/Local)      │
└───────────────────┘  └───────────────────┘  └───────────────────┘
          │                       │                       │
          └───────────────────────┼───────────────────────┘
                                  │
                    ┌─────────────▼─────────────┐
                    │      Database Layer       │
                    │  PostgreSQL + Redis       │
                    └───────────────────────────┘
```

## Teknoloji Stack

### Frontend (Next.js 14)
- **Framework**: Next.js 14 (App Router)
- **Styling**: TailwindCSS + Custom Components
- **State Management**: Zustand + React Query
- **Forms**: React Hook Form + Zod
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Charts**: Recharts

### Backend (FastAPI)
- **Framework**: FastAPI (Python 3.11+)
- **Database**: PostgreSQL 15
- **Cache**: Redis 7
- **ORM**: SQLAlchemy 2.0
- **Authentication**: JWT + OAuth2
- **Validation**: Pydantic
- **Documentation**: Auto-generated OpenAPI/Swagger

### AI Services
- **Primary**: OpenAI GPT-4/GPT-3.5
- **Secondary**: Google Gemini
- **Alternative**: Cohere
- **Embeddings**: OpenAI text-embedding-3-small
- **Image Processing**: Pillow + OpenCV

### Infrastructure
- **Containerization**: Docker + Docker Compose
- **Reverse Proxy**: Nginx
- **Monitoring**: Custom logging + health checks
- **CI/CD**: GitHub Actions (planned)

## Veritabanı Şeması

### Ana Tablolar

#### Users
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    user_type ENUM('freelancer', 'client', 'admin'),
    status ENUM('active', 'inactive', 'suspended', 'pending'),
    bio TEXT,
    avatar_url VARCHAR(500),
    hourly_rate DECIMAL(10,2),
    rating DECIMAL(3,2) DEFAULT 0.0,
    total_earnings DECIMAL(12,2) DEFAULT 0.0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Projects
```sql
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    project_type ENUM('fixed', 'hourly', 'recurring'),
    status ENUM('draft', 'open', 'in_progress', 'completed', 'cancelled'),
    budget_min DECIMAL(10,2),
    budget_max DECIMAL(10,2),
    client_id INTEGER REFERENCES users(id),
    assigned_freelancer_id INTEGER REFERENCES users(id),
    ai_generated_description TEXT,
    ai_suggested_skills JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Proposals
```sql
CREATE TABLE proposals (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id),
    freelancer_id INTEGER REFERENCES users(id),
    amount DECIMAL(10,2) NOT NULL,
    delivery_time INTEGER, -- days
    description TEXT NOT NULL,
    ai_generated_proposal TEXT,
    status ENUM('pending', 'accepted', 'rejected'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## AI Servisleri Mimarisi

### 1. Proje Detaylandırma (ProjectExpander)
```python
class ProjectExpander:
    async def expand_project_description(self, short_description: str) -> Dict:
        # Kısa açıklamayı detaylı proje tanımına dönüştür
        pass
    
    async def suggest_budget(self, description: str, category: str) -> Dict:
        # Proje için bütçe önerisi
        pass
    
    async def suggest_skills(self, description: str) -> List[str]:
        # Gerekli becerileri öner
        pass
```

### 2. Teklif Yazma (ProposalWriter)
```python
class ProposalWriter:
    async def generate_proposal(self, project: Project, freelancer: User) -> str:
        # Freelancer'a özel teklif oluştur
        pass
    
    async def optimize_proposal(self, proposal: str) -> str:
        # Teklifi optimize et
        pass
```

### 3. Eşleştirme (FreelancerMatcher)
```python
class FreelancerMatcher:
    async def find_matches(self, project: Project) -> List[User]:
        # Projeye uygun freelancer'ları bul
        pass
    
    async def calculate_similarity(self, project: Project, freelancer: User) -> float:
        # Benzerlik skoru hesapla
        pass
```

### 4. Dolandırıcılık Tespiti (FraudDetector)
```python
class FraudDetector:
    async def detect_fraud(self, content: str) -> Dict:
        # Dolandırıcılık riskini değerlendir
        pass
    
    async def classify_content(self, text: str) -> str:
        # İçeriği sınıflandır
        pass
```

## API Endpoints

### Authentication
```
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
GET  /api/v1/auth/me
```

### Projects
```
GET    /api/v1/projects
POST   /api/v1/projects
GET    /api/v1/projects/{id}
PUT    /api/v1/projects/{id}
DELETE /api/v1/projects/{id}
POST   /api/v1/projects/{id}/expand-ai
```

### Proposals
```
GET    /api/v1/proposals
POST   /api/v1/proposals
GET    /api/v1/proposals/{id}
PUT    /api/v1/proposals/{id}
POST   /api/v1/proposals/{id}/generate-ai
```

### Users
```
GET    /api/v1/users
GET    /api/v1/users/{id}
PUT    /api/v1/users/{id}
POST   /api/v1/users/{id}/profile-ai
```

### AI Services
```
POST /api/v1/ai/expand-project
POST /api/v1/ai/generate-proposal
POST /api/v1/ai/find-matches
POST /api/v1/ai/detect-fraud
POST /api/v1/ai/optimize-profile
```

## Güvenlik

### Authentication & Authorization
- JWT token tabanlı kimlik doğrulama
- Role-based access control (RBAC)
- OAuth2 entegrasyonu (Google, GitHub)
- Rate limiting ve brute force koruması

### Data Protection
- Password hashing (bcrypt)
- Input validation ve sanitization
- SQL injection koruması
- XSS koruması
- CSRF koruması

### API Security
- HTTPS zorunluluğu
- API key authentication
- Request signing
- Audit logging

## Performance

### Caching Strategy
- Redis ile session caching
- Database query caching
- API response caching
- Static asset caching

### Database Optimization
- Indexing strategy
- Query optimization
- Connection pooling
- Read replicas (production)

### Frontend Optimization
- Code splitting
- Lazy loading
- Image optimization
- CDN kullanımı

## Monitoring & Logging

### Application Monitoring
- Health checks
- Performance metrics
- Error tracking
- User analytics

### Infrastructure Monitoring
- Container health
- Resource usage
- Network latency
- Database performance

### Logging
- Structured logging (JSON)
- Log levels (DEBUG, INFO, WARNING, ERROR)
- Log aggregation
- Log retention policies

## Deployment

### Development
```bash
# Local development
./scripts/setup.sh
docker-compose up -d
```

### Production
```bash
# Production deployment
docker-compose -f docker-compose.prod.yml up -d
```

### Environment Variables
- Development: `.env` files
- Production: Environment variables
- Secrets: Vault/HashiCorp (planned)

## Scaling Strategy

### Horizontal Scaling
- Load balancer (Nginx)
- Multiple API instances
- Database read replicas
- CDN for static assets

### Vertical Scaling
- Resource optimization
- Database tuning
- Cache optimization
- Code optimization

## Future Enhancements

### Planned Features
- Real-time chat (WebSocket)
- Video calls (WebRTC)
- Mobile app (React Native)
- Advanced analytics
- Machine learning models
- Blockchain integration

### Technical Improvements
- Microservices architecture
- Event-driven architecture
- GraphQL API
- Serverless functions
- Kubernetes deployment 