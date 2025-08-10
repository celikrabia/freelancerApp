# 🚀 AI Freelancer Platform - Başlangıç Kılavuzu

## Hızlı Başlangıç

Bu kılavuz, AI Freelancer Platform'u yerel geliştirme ortamınızda çalıştırmanız için gereken adımları içerir.

## Gereksinimler

### Sistem Gereksinimleri
- **İşletim Sistemi**: macOS, Linux, Windows (WSL2)
- **RAM**: En az 8GB (16GB önerilen)
- **Disk Alanı**: En az 10GB boş alan
- **İnternet**: Kurulum sırasında gerekli

### Yazılım Gereksinimleri
- **Docker**: 20.10+ ve Docker Compose
- **Node.js**: 18.0+ 
- **Python**: 3.11+
- **Git**: 2.30+

## Kurulum Adımları

### 1. Projeyi İndirin

```bash
# Projeyi klonlayın
git clone https://github.com/your-username/ai-freelancer-platform.git
cd ai-freelancer-platform

# Veya mevcut dizindeyseniz
# (Zaten doğru dizindesiniz)
```

### 2. Otomatik Kurulum (Önerilen)

```bash
# Kurulum scriptini çalıştırın
./scripts/setup.sh
```

Bu script şunları yapacak:
- ✅ Gereksinimleri kontrol eder
- ✅ Environment dosyalarını oluşturur
- ✅ Bağımlılıkları yükler
- ✅ Docker servislerini başlatır
- ✅ Kurulum durumunu raporlar

### 3. Manuel Kurulum (Alternatif)

Eğer otomatik kurulum çalışmazsa, adım adım manuel kurulum yapabilirsiniz:

#### Environment Dosyalarını Hazırlayın

```bash
# Backend environment
cp backend/env.example backend/.env

# Frontend environment
cp frontend/env.example frontend/.env.local

# Admin environment
cp frontend/env.example admin-dashboard/.env.local
```

#### Environment Dosyalarını Düzenleyin

**Backend (.env)**
```env
# AI API anahtarlarınızı ekleyin
OPENAI_API_KEY=your-openai-api-key
GEMINI_API_KEY=your-gemini-api-key
COHERE_API_KEY=your-cohere-api-key

# Veritabanı ayarları
DATABASE_URL=postgresql://freelancer_user:freelancer_password@localhost/freelancer_db
REDIS_URL=redis://localhost:6379

# Güvenlik
SECRET_KEY=your-super-secret-key-change-in-production
```

**Frontend (.env.local)**
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=AI Freelancer Platform
```

#### Bağımlılıkları Yükleyin

```bash
# Backend
cd backend
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cd ..

# Frontend
cd frontend
npm install
cd ..

# Admin Dashboard
cd admin-dashboard
npm install
cd ..
```

#### Docker Servislerini Başlatın

```bash
# Servisleri başlatın
docker-compose up -d

# Durumu kontrol edin
docker-compose ps
```

## Servisleri Başlatma

### Docker ile (Önerilen)

```bash
# Tüm servisleri başlat
docker-compose up -d

# Belirli servisleri başlat
docker-compose up -d backend frontend admin

# Logları görüntüle
docker-compose logs -f

# Servisleri durdur
docker-compose down
```

### Manuel Başlatma

```bash
# Backend (Terminal 1)
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Frontend (Terminal 2)
cd frontend
npm run dev

# Admin Dashboard (Terminal 3)
cd admin-dashboard
npm run dev
```

## Erişim URL'leri

Kurulum tamamlandıktan sonra şu URL'lerden erişebilirsiniz:

| Servis | URL | Açıklama |
|--------|-----|----------|
| **Frontend** | http://localhost:3000 | Ana kullanıcı arayüzü |
| **Admin Panel** | http://localhost:3001 | Yönetim paneli |
| **API Docs** | http://localhost:8000/docs | Swagger dokümantasyonu |
| **API Health** | http://localhost:8000/health | API sağlık kontrolü |
| **Database** | localhost:5432 | PostgreSQL |
| **Cache** | localhost:6379 | Redis |

## İlk Kullanım

### 1. Admin Hesabı Oluşturun

```bash
# Veritabanına bağlanın
docker-compose exec postgres psql -U freelancer_user -d freelancer_db

# Admin kullanıcısı oluşturun
INSERT INTO users (email, username, full_name, hashed_password, user_type, status, is_verified)
VALUES ('admin@example.com', 'admin', 'System Admin', 'hashed_password', 'admin', 'active', true);
```

### 2. AI API Anahtarlarını Ekleyin

**OpenAI API Key Alın:**
1. https://platform.openai.com adresine gidin
2. Hesap oluşturun veya giriş yapın
3. API Keys bölümünden yeni anahtar oluşturun
4. `backend/.env` dosyasına ekleyin

**Gemini API Key Alın:**
1. https://makersuite.google.com/app/apikey adresine gidin
2. Google hesabınızla giriş yapın
3. API key oluşturun
4. `backend/.env` dosyasına ekleyin

### 3. Test Verileri Ekleyin

```bash
# Test verilerini yükleyin
curl -X POST http://localhost:8000/api/v1/seed/test-data
```

## Geliştirme

### Kod Yapısı

```
├── backend/                 # FastAPI Backend
│   ├── app/
│   │   ├── api/            # API endpoints
│   │   ├── core/           # Konfigürasyon
│   │   ├── models/         # Veritabanı modelleri
│   │   ├── services/       # İş mantığı
│   │   └── ai/             # AI servisleri
│   └── requirements.txt
├── frontend/               # Next.js Frontend
│   ├── app/               # App Router
│   ├── components/        # React bileşenleri
│   └── package.json
├── admin-dashboard/        # Admin Panel
└── docs/                  # Dokümantasyon
```

### Yaygın Komutlar

```bash
# Backend geliştirme
cd backend
source venv/bin/activate
uvicorn app.main:app --reload

# Frontend geliştirme
cd frontend
npm run dev

# Veritabanı migration
cd backend
alembic upgrade head

# Test çalıştırma
cd backend
pytest

# Linting
cd frontend
npm run lint
```

### Debugging

```bash
# Docker logları
docker-compose logs -f backend
docker-compose logs -f frontend

# Veritabanına bağlan
docker-compose exec postgres psql -U freelancer_user -d freelancer_db

# Redis'e bağlan
docker-compose exec redis redis-cli
```

## Sorun Giderme

### Yaygın Sorunlar

#### 1. Port Çakışması
```bash
# Kullanılan portları kontrol edin
lsof -i :3000
lsof -i :8000
lsof -i :5432

# Servisleri durdurun
docker-compose down
```

#### 2. Veritabanı Bağlantı Hatası
```bash
# PostgreSQL'i yeniden başlatın
docker-compose restart postgres

# Bağlantıyı test edin
docker-compose exec postgres psql -U freelancer_user -d freelancer_db -c "SELECT 1;"
```

#### 3. AI API Hatası
```bash
# API anahtarlarını kontrol edin
cat backend/.env | grep API_KEY

# Test isteği gönderin
curl -X POST http://localhost:8000/api/v1/ai/test
```

#### 4. Node Modules Hatası
```bash
# Node modules'ı temizleyin
cd frontend
rm -rf node_modules package-lock.json
npm install

cd ../admin-dashboard
rm -rf node_modules package-lock.json
npm install
```

### Log Dosyaları

```bash
# Backend logları
tail -f backend/logs/app.log

# Docker logları
docker-compose logs -f

# Nginx logları (production)
docker-compose logs -f nginx
```

## Production Deployment

### Environment Hazırlığı

```bash
# Production environment dosyası
cp docker-compose.yml docker-compose.prod.yml

# SSL sertifikaları
mkdir -p nginx/ssl
# SSL sertifikalarınızı buraya ekleyin
```

### Deployment

```bash
# Production build
docker-compose -f docker-compose.prod.yml build

# Production başlat
docker-compose -f docker-compose.prod.yml up -d

# Health check
curl https://your-domain.com/health
```

## Katkıda Bulunma

### Geliştirme Süreci

1. **Fork yapın** ve feature branch oluşturun
2. **Kodunuzu yazın** ve test edin
3. **Commit yapın** açıklayıcı mesajlarla
4. **Push yapın** ve Pull Request açın

### Kod Standartları

- **Python**: Black, isort, flake8
- **JavaScript**: ESLint, Prettier
- **Commit Messages**: Conventional Commits
- **Documentation**: Markdown formatında

### Test Yazma

```bash
# Backend testleri
cd backend
pytest tests/

# Frontend testleri
cd frontend
npm test

# E2E testleri
npm run test:e2e
```

## Destek

### Yardım Alma

- **GitHub Issues**: Bug raporları ve özellik istekleri
- **Discussions**: Genel sorular ve tartışmalar
- **Documentation**: Detaylı dokümantasyon

### İletişim

- **Email**: support@freelancer-ai.com
- **Discord**: [AI Freelancer Community](https://discord.gg/freelancer-ai)
- **Twitter**: [@freelancer_ai](https://twitter.com/freelancer_ai)

## Lisans

Bu proje MIT lisansı altında lisanslanmıştır. Detaylar için [LICENSE](LICENSE) dosyasına bakın.

---

**🎉 Tebrikler!** AI Freelancer Platform'u başarıyla kurduğunuz için teşekkürler. 

Artık yapay zeka destekli freelancer platformunuzu geliştirmeye başlayabilirsiniz! 🚀 