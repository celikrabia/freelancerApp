# 🎯 Admin Paneli Kullanım Kılavuzu

## 📋 İçindekiler
1. [Admin Paneline Erişim](#admin-paneline-erisim)
2. [Dashboard (Ana Sayfa)](#dashboard-ana-sayfa)
3. [Kullanıcı Yönetimi](#kullanici-yonetimi)
4. [Proje Yönetimi](#proje-yonetimi)
5. [Diğer Modüller](#diger-moduller)
6. [Güvenlik ve Yetkiler](#guvenlik-ve-yetkiler)

---

## 🔐 Admin Paneline Erişim

### **URL ve Port Bilgileri:**
- **Admin Panel URL:** `http://localhost:3001`
- **Backend API:** `http://localhost:8000`
- **Frontend:** `http://localhost:3000`

### **Varsayılan Admin Hesabı:**
```
E-posta: admin@freelancer.com
Şifre: admin123
```

### **Admin Paneli Başlatma:**
```bash
# Admin panelini başlat
cd admin-dashboard
npm run dev

# Backend'i başlat
cd backend
python -m uvicorn app.main:app --reload --port 8000

# Frontend'i başlat
cd frontend
npm run dev
```

---

## 📊 Dashboard (Ana Sayfa)

### **Genel İstatistikler:**
- **Toplam Kullanıcı Sayısı**
- **Freelancer ve Müşteri Dağılımı**
- **Aktif Proje Sayısı**
- **Günlük/Haftalık Gelir**
- **Tamamlanan Proje Oranı**

### **Grafikler ve Analizler:**
- **Gelir Grafiği:** Aylık/haftalık gelir trendi
- **Kullanıcı Büyüme Grafiği:** Yeni kayıt trendi
- **Proje Durumu Dağılımı:** Açık, devam eden, tamamlanan projeler
- **AI Analitik Raporları:** Yapay zeka destekli öngörüler

### **Son Aktiviteler:**
- Yeni kullanıcı kayıtları
- Proje oluşturma/bitirme
- Ödeme işlemleri
- Sistem güncellemeleri

---

## 👥 Kullanıcı Yönetimi

### **Kullanıcı Listesi:**
- Tüm kullanıcıları görüntüleme
- Arama ve filtreleme
- Kullanıcı türüne göre sınıflandırma (Freelancer/Müşteri/Admin)

### **Kullanıcı İşlemleri:**
- ✅ **Aktifleştirme/Pasifleştirme**
- ✅ **Doğrulama/Doğrulama Kaldırma**
- ✅ **Profil Düzenleme**
- ✅ **Kullanıcı Silme**

### **Toplu İşlemler:**
- Çoklu kullanıcı seçimi
- Toplu aktifleştirme/pasifleştirme
- Toplu doğrulama
- Toplu e-posta gönderimi

### **Kullanıcı İstatistikleri:**
- Toplam proje sayısı
- Tamamlanan proje sayısı
- Toplam kazanç
- Son giriş tarihi
- Hesap durumu

---

## 📋 Proje Yönetimi

### **Proje Listesi:**
- Tüm projeleri görüntüleme
- Durum bazlı filtreleme
- Kategori bazlı sınıflandırma
- Bütçe aralığı filtreleme

### **Proje Durumları:**
- 🔴 **Beklemede:** Onay bekleyen projeler
- 🟢 **Açık:** Teklif almaya hazır projeler
- 🔵 **Devam Ediyor:** Aktif olarak çalışılan projeler
- 🟣 **Tamamlandı:** Bitirilen projeler
- ⚫ **İptal Edildi:** İptal edilen projeler

### **Proje İşlemleri:**
- ✅ **Onaylama/Reddetme**
- ✅ **Durum Güncelleme**
- ✅ **Bütçe Düzenleme**
- ✅ **Kategori Değiştirme**
- ✅ **Öne Çıkarma**

### **Proje Detayları:**
- Müşteri bilgileri
- Freelancer bilgileri (atanmışsa)
- Teklif sayısı
- Proje açıklaması
- Oluşturulma tarihi

---

## 🏢 Diğer Modüller

### **Freelancer Yönetimi:**
- Freelancer profillerini görüntüleme
- Beceri ve portföy yönetimi
- Performans değerlendirmesi
- Doğrulama işlemleri

### **Müşteri Yönetimi:**
- Müşteri hesaplarını yönetme
- Proje geçmişi
- Ödeme geçmişi
- İletişim bilgileri

### **Teklif Yönetimi:**
- Proje tekliflerini görüntüleme
- Teklif onaylama/reddetme
- Fiyatlandırma kontrolü
- Teklif geçmişi

### **Mesaj Yönetimi:**
- Kullanıcı mesajlarını izleme
- Spam kontrolü
- Mesaj moderasyonu
- Toplu mesaj gönderimi

### **Değerlendirme Yönetimi:**
- Kullanıcı değerlendirmelerini yönetme
- Değerlendirme onaylama/reddetme
- Puan sistemi ayarları
- Değerlendirme raporları

### **Ödeme Yönetimi:**
- Ödeme işlemlerini takip etme
- Komisyon hesaplamaları
- Ödeme raporları
- Para çekme işlemleri

### **Raporlar:**
- Detaylı analitik raporlar
- Gelir raporları
- Kullanıcı aktivite raporları
- Performans metrikleri
- Excel/PDF export

### **Site Ayarları:**
- Platform genel ayarları
- Komisyon oranları
- Site bilgileri
- E-posta şablonları
- Bildirim ayarları

### **İçerik Yönetimi:**
- Ana sayfa içeriklerini düzenleme
- Hakkımızda, şartlar, gizlilik sayfaları
- Blog yazıları
- Duyurular ve bildirimler

### **Güvenlik:**
- Güvenlik ayarları
- Sistem logları
- Şüpheli aktivite takibi
- IP kısıtlamaları
- Güvenlik raporları

### **Sistem Durumu:**
- Sunucu performansı
- Veritabanı durumu
- API sağlığı
- Yedekleme durumu
- Sistem uyarıları

---

## 🔒 Güvenlik ve Yetkiler

### **Admin Yetkileri:**
- ✅ Tüm kullanıcıları görüntüleme ve yönetme
- ✅ Tüm projeleri görüntüleme ve yönetme
- ✅ Sistem ayarlarını değiştirme
- ✅ Raporları görüntüleme
- ✅ Güvenlik loglarını izleme

### **Güvenlik Önlemleri:**
- JWT token tabanlı kimlik doğrulama
- Admin yetkisi kontrolü
- API rate limiting
- Güvenli şifre politikası
- Oturum yönetimi

### **Log ve İzleme:**
- Tüm admin işlemleri loglanır
- Şüpheli aktiviteler izlenir
- Güvenlik uyarıları
- Sistem performans metrikleri

---

## 🚀 Hızlı Başlangıç

### **1. Admin Paneline Giriş:**
```
URL: http://localhost:3001
E-posta: admin@freelancer.com
Şifre: admin123
```

### **2. İlk Adımlar:**
1. Dashboard'u inceleyin
2. Kullanıcı listesini kontrol edin
3. Proje durumlarını gözden geçirin
4. Sistem ayarlarını kontrol edin

### **3. Temel İşlemler:**
- **Kullanıcı Doğrulama:** Kullanıcılar → Doğrula
- **Proje Onaylama:** Projeler → Onayla
- **Rapor Görüntüleme:** Raporlar → İlgili rapor
- **Sistem Durumu:** Sistem Durumu → Kontrol et

---

## 📞 Destek

### **Teknik Destek:**
- Backend API: `http://localhost:8000/docs`
- Admin Panel: `http://localhost:3001`
- Frontend: `http://localhost:3000`

### **Yaygın Sorunlar:**
1. **404 Hatası:** Port numaralarını kontrol edin
2. **Bağlantı Hatası:** Backend'in çalıştığından emin olun
3. **Yetki Hatası:** Admin hesabının doğru olduğunu kontrol edin

---

## 🎯 Özellikler Özeti

### ✅ **Tamamlanan Özellikler:**
- Kapsamlı admin paneli
- Kullanıcı yönetimi
- Proje yönetimi
- Dashboard ve istatistikler
- Güvenlik kontrolleri
- Responsive tasarım

### 🔄 **Geliştirilecek Özellikler:**
- Gelişmiş raporlama
- E-posta yönetimi
- Dosya yönetimi
- API dokümantasyonu
- Mobil uygulama

---

**🎉 Admin paneliniz hazır! Güvenli ve verimli bir şekilde platformunuzu yönetebilirsiniz.** 