# AI Freelancer Platform

Yapay zeka destekli profesyonel freelancer platformu.

## 🚀 Hızlı Başlatma

### Tek Komutla Başlat
```bash
./start.sh
```

### Sistemi Durdur
```bash
./stop.sh
```

### Yeniden Başlat
```bash
./restart.sh
```

### Logları Görüntüle
```bash
./logs.sh
```

## 📱 Erişim Linkleri

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## 👤 Test Hesabı

- **Email**: rabia.celk150@gmail.com
- **Şifre**: test123

## 🛠️ Manuel Başlatma

### Backend Başlat
```bash
cd backend
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend Başlat
```bash
cd frontend
npm run dev
```

## 📋 Özellikler

- ✅ **AI Destekli Teklif Yazma**
- ✅ **Profil Yönetimi**
- ✅ **Portfolio Sistemi**
- ✅ **Mesajlaşma**
- ✅ **Proje Yönetimi**
- ✅ **Freelancer Arama**
- ✅ **Admin Paneli**

## 🔧 Teknolojiler

- **Frontend**: Next.js, React, TypeScript, Tailwind CSS
- **Backend**: FastAPI, Python, SQLAlchemy
- **Database**: SQLite
- **AI**: OpenAI, Google Gemini
- **Authentication**: JWT

## 📁 Proje Yapısı

```
freelencer son/
├── frontend/          # Next.js uygulaması
├── backend/           # FastAPI uygulaması
├── admin-dashboard/   # Admin paneli
├── start.sh          # Başlatma scripti
├── stop.sh           # Durdurma scripti
├── restart.sh        # Yeniden başlatma scripti
└── logs.sh           # Log görüntüleme scripti
```

## 🚀 Geliştirme

### Gereksinimler
- Node.js 18+
- Python 3.11+
- npm

### Kurulum
```bash
# Backend bağımlılıkları
cd backend
pip install -r requirements.txt

# Frontend bağımlılıkları
cd frontend
npm install
```

## 📞 Destek

Herhangi bir sorun yaşarsanız:
1. `./logs.sh` ile logları kontrol edin
2. `./restart.sh` ile sistemi yeniden başlatın
3. Manuel başlatma komutlarını deneyin 