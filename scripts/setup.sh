#!/bin/bash

# AI Freelancer Platform Setup Script
echo "🚀 AI Freelancer Platform kurulumu başlatılıyor..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker bulunamadı. Lütfen Docker'ı yükleyin."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose bulunamadı. Lütfen Docker Compose'u yükleyin."
        exit 1
    fi
    
    print_success "Docker ve Docker Compose bulundu"
}

# Check if Node.js is installed
check_node() {
    if ! command -v node &> /dev/null; then
        print_error "Node.js bulunamadı. Lütfen Node.js 18+ yükleyin."
        exit 1
    fi
    
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_error "Node.js 18+ gerekli. Mevcut versiyon: $(node -v)"
        exit 1
    fi
    
    print_success "Node.js $(node -v) bulundu"
}

# Check if Python is installed
check_python() {
    if ! command -v python3 &> /dev/null; then
        print_error "Python 3 bulunamadı. Lütfen Python 3.11+ yükleyin."
        exit 1
    fi
    
    PYTHON_VERSION=$(python3 -c "import sys; print(f'{sys.version_info.major}.{sys.version_info.minor}')")
    PYTHON_MAJOR=$(echo $PYTHON_VERSION | cut -d'.' -f1)
    PYTHON_MINOR=$(echo $PYTHON_VERSION | cut -d'.' -f2)
    
    if [ "$PYTHON_MAJOR" -lt 3 ] || ([ "$PYTHON_MAJOR" -eq 3 ] && [ "$PYTHON_MINOR" -lt 11 ]); then
        print_error "Python 3.11+ gerekli. Mevcut versiyon: $PYTHON_VERSION"
        exit 1
    fi
    
    print_success "Python $PYTHON_VERSION bulundu"
}

# Setup environment files
setup_env_files() {
    print_status "Environment dosyaları oluşturuluyor..."
    
    # Backend .env
    if [ ! -f "backend/.env" ]; then
        cp backend/env.example backend/.env
        print_success "Backend .env dosyası oluşturuldu"
    else
        print_warning "Backend .env dosyası zaten mevcut"
    fi
    
    # Frontend .env
    if [ ! -f "frontend/.env.local" ]; then
        cp frontend/env.example frontend/.env.local
        print_success "Frontend .env.local dosyası oluşturuldu"
    else
        print_warning "Frontend .env.local dosyası zaten mevcut"
    fi
    
    # Admin .env
    if [ ! -f "admin-dashboard/.env.local" ]; then
        cp frontend/env.example admin-dashboard/.env.local
        print_success "Admin .env.local dosyası oluşturuldu"
    else
        print_warning "Admin .env.local dosyası zaten mevcut"
    fi
}

# Install backend dependencies
setup_backend() {
    print_status "Backend bağımlılıkları yükleniyor..."
    
    cd backend
    
    # Create virtual environment
    if [ ! -d "venv" ]; then
        python3 -m venv venv
        print_success "Python virtual environment oluşturuldu"
    fi
    
    # Activate virtual environment and install dependencies
    source venv/bin/activate
    pip install --upgrade pip
    pip install -r requirements.txt
    
    cd ..
    print_success "Backend bağımlılıkları yüklendi"
}

# Install frontend dependencies
setup_frontend() {
    print_status "Frontend bağımlılıkları yükleniyor..."
    
    cd frontend
    npm install
    cd ..
    
    print_success "Frontend bağımlılıkları yüklendi"
}

# Install admin dependencies
setup_admin() {
    print_status "Admin paneli bağımlılıkları yükleniyor..."
    
    cd admin-dashboard
    npm install
    cd ..
    
    print_success "Admin paneli bağımlılıkları yüklendi"
}

# Start services with Docker
start_services() {
    print_status "Docker servisleri başlatılıyor..."
    
    # Stop existing containers
    docker-compose down
    
    # Build and start services
    docker-compose up -d --build
    
    print_success "Docker servisleri başlatıldı"
}

# Show service URLs
show_urls() {
    echo ""
    print_success "🎉 Kurulum tamamlandı!"
    echo ""
    echo "📱 Servis URL'leri:"
    echo "   Frontend:     http://localhost:3000"
    echo "   Admin Panel:  http://localhost:3001"
    echo "   API Docs:     http://localhost:8000/docs"
    echo "   API Health:   http://localhost:8000/health"
    echo ""
    echo "🔧 Yönetim Komutları:"
    echo "   Servisleri durdur: docker-compose down"
    echo "   Logları görüntüle: docker-compose logs -f"
    echo "   Servisleri yeniden başlat: docker-compose restart"
    echo ""
    echo "⚠️  Önemli Notlar:"
    echo "   1. Environment dosyalarını düzenleyin (.env dosyaları)"
    echo "   2. AI API anahtarlarını ekleyin"
    echo "   3. Veritabanı bağlantısını kontrol edin"
    echo ""
}

# Main setup function
main() {
    echo "=========================================="
    echo "  AI Freelancer Platform Setup Script"
    echo "=========================================="
    echo ""
    
    # Check prerequisites
    check_docker
    check_node
    check_python
    
    # Setup environment files
    setup_env_files
    
    # Install dependencies
    setup_backend
    setup_frontend
    setup_admin
    
    # Start services
    start_services
    
    # Show results
    show_urls
}

# Run main function
main 