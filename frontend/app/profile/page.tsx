'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import useAuth from '../../hooks/useAuth';

interface User {
  id: number;
  email: string;
  full_name: string;
  user_type: string;
  location: string;
  bio: string;
  is_verified: boolean;
  created_at: string;
}

interface Portfolio {
  id: number;
  title: string;
  description: string;
  image_url: string;
  project_url: string;
  technologies: string[];
  created_at: string;
}

interface Experience {
  id: number;
  title: string;
  company: string;
  description: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
}

export default function Profile() {
  const router = useRouter();
  const { isAuthenticated, isLoading, user: authUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('profile');
  const [editing, setEditing] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  
  // Form states
  const [profileData, setProfileData] = useState({
    full_name: '',
    location: '',
    bio: '',
    hourly_rate: '',
    skills_text: '',
    website: '',
    linkedin: '',
    github: '',
    experience_years: '',
    total_earnings: '',
    completed_projects: '',
    rating: '',
    phone: '',
    avatar_url: ''
  });

  const [portfolioData, setPortfolioData] = useState({
    title: '',
    description: '',
    project_url: '',
    technologies: ''
  });

  const [settingsData, setSettingsData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
    email_notifications: true,
    project_notifications: true
  });

  // Mock data
  const [portfolio, setPortfolio] = useState<Portfolio[]>([
    {
      id: 1,
      title: "E-Ticaret Platformu",
      description: "React ve Node.js ile geliştirilmiş modern e-ticaret platformu",
      image_url: "/api/placeholder/300/200",
      project_url: "https://example.com",
      technologies: ["React", "Node.js", "MongoDB"],
      created_at: "2024-01-15"
    }
  ]);

  const [experiences, setExperiences] = useState<Experience[]>([
    {
      id: 1,
      title: "Senior Frontend Developer",
      company: "TechCorp",
      description: "React ve TypeScript ile büyük ölçekli web uygulamaları geliştirme",
      start_date: "2022-01-01",
      end_date: "",
      is_current: true
    }
  ]);

  useEffect(() => {
    if (!isAuthenticated && !isLoading) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  const fetchUserProfile = useCallback(async () => {
    try {
      // Önce localStorage'dan token al
      let token = localStorage.getItem('token');
      
      // Eğer localStorage'da yoksa, authUser'dan al
      if (!token && authUser) {
        // authUser'dan token alamayız, sadece localStorage'dan alabiliriz
        console.error('No token found in localStorage');
        setError('Giriş yapmanız gerekiyor');
        setLoading(false);
        return;
      }
      
      if (!token) {
        console.error('No token found');
        setError('Giriş yapmanız gerekiyor');
        setLoading(false);
        return;
      }
      
      console.log('Fetching profile with token:', token.substring(0, 20) + '...');
      
      const response = await fetch('http://127.0.0.1:8001/api/v1/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const userData = await response.json();
        console.log('Profile data received:', userData);
        setUser(userData);
        setProfileData({
          full_name: userData.full_name || '',
          location: userData.location || '',
          bio: userData.bio || '',
          hourly_rate: userData.hourly_rate || '',
          skills_text: userData.skills_text || userData.skills || '',
          website: userData.website || '',
          linkedin: userData.linkedin || '',
          github: userData.github || '',
          experience_years: userData.experience_years || '',
          total_earnings: userData.total_earnings || '',
          completed_projects: userData.completed_projects || '',
          rating: userData.rating || '',
          phone: userData.phone || '',
          avatar_url: userData.avatar_url || ''
        });
        setError(''); // Hata mesajını temizle
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Profile fetch error:', response.status, errorData);
        setError('Profil bilgileri alınamadı: ' + (errorData.detail || `HTTP ${response.status}`));
      }
    } catch (err) {
      console.error('Profile fetch error:', err);
      setError('Bağlantı hatası');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUserProfile();
    }
  }, [isAuthenticated, fetchUserProfile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://127.0.0.1:8001/api/v1/freelancers/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          full_name: profileData.full_name,
          location: profileData.location,
          bio: profileData.bio,
          hourly_rate: profileData.hourly_rate,
          skills: profileData.skills_text,
          website: profileData.website,
          linkedin: profileData.linkedin,
          github: profileData.github,
          phone: profileData.phone
        })
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setUser(updatedUser);
        setEditing(false);
        setError('');
      } else {
        const data = await response.json();
        setError(data.detail || 'Güncelleme sırasında hata oluştu');
      }
    } catch (err) {
      setError('Bağlantı hatası');
    } finally {
      setLoading(false);
    }
  };

  const handleBeautifyBio = async () => {
    if (!profileData.bio.trim()) return;
    setAiLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Giriş yapmanız gerekiyor.');
        setAiLoading(false);
        return;
      }
      
      const response = await fetch('http://127.0.0.1:8001/api/v1/ai/beautify-profile', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          bio_text: profileData.bio
        })
      });
      if (response.ok) {
        const data = await response.json();
        setProfileData(prev => ({ ...prev, bio: data.optimized_text }));
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('AI beautify error:', errorData);
        alert('AI servisiyle güzelleştirme başarısız: ' + (errorData.detail || 'Bilinmeyen hata'));
      }
    } catch (err) {
      console.error('AI beautify error:', err);
      alert('AI servisiyle bağlantı hatası.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddPortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    const newPortfolio: Portfolio = {
      id: Date.now(),
      title: portfolioData.title,
      description: portfolioData.description,
      image_url: "/api/placeholder/300/200",
      project_url: portfolioData.project_url,
      technologies: portfolioData.technologies.split(',').map(t => t.trim()),
      created_at: new Date().toISOString().split('T')[0]
    };
    setPortfolio([...portfolio, newPortfolio]);
    setPortfolioData({ title: '', description: '', project_url: '', technologies: '' });
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (settingsData.new_password !== settingsData.confirm_password) {
      setError('Yeni şifreler eşleşmiyor');
      return;
    }
    // Password change logic here
    alert('Şifre değiştirme özelliği yakında eklenecek');
  };

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">Profil yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    router.push('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Profil</h1>
          <p className="text-gray-600 mt-2">Hesap bilgilerinizi ve portfolyonuzu yönetin</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'profile', name: 'Profil Bilgileri', icon: '👤' },
                { id: 'portfolio', name: 'Portfolyo', icon: '💼' },
                { id: 'experience', name: 'Deneyim', icon: '📈' },
                { id: 'settings', name: 'Ayarlar', icon: '⚙️' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            <AnimatePresence mode="wait">
              {activeTab === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                      {error}
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">Profil Bilgileri</h2>
                      <p className="text-gray-600">Kişisel bilgilerinizi güncelleyin</p>
                    </div>
                    <button
                      onClick={() => setEditing(!editing)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      {editing ? 'İptal' : 'Düzenle'}
                    </button>
                  </div>

                  <form onSubmit={handleUpdateProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Ad Soyad
                        </label>
                        <input
                          type="text"
                          value={profileData.full_name}
                          onChange={(e) => setProfileData(prev => ({ ...prev, full_name: e.target.value }))}
                          disabled={!editing}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Konum
                        </label>
                        <input
                          type="text"
                          value={profileData.location}
                          onChange={(e) => setProfileData(prev => ({ ...prev, location: e.target.value }))}
                          disabled={!editing}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Saatlik Ücret ($)
                        </label>
                        <input
                          type="number"
                          value={profileData.hourly_rate}
                          onChange={(e) => setProfileData(prev => ({ ...prev, hourly_rate: e.target.value }))}
                          disabled={!editing}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Deneyim (Yıl)
                        </label>
                        <input
                          type="number"
                          value={profileData.experience_years}
                          onChange={(e) => setProfileData(prev => ({ ...prev, experience_years: e.target.value }))}
                          disabled={!editing}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Toplam Kazanç ($)
                        </label>
                        <input
                          type="number"
                          value={profileData.total_earnings}
                          onChange={(e) => setProfileData(prev => ({ ...prev, total_earnings: e.target.value }))}
                          disabled={!editing}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Tamamlanan Proje
                        </label>
                        <input
                          type="number"
                          value={profileData.completed_projects}
                          onChange={(e) => setProfileData(prev => ({ ...prev, completed_projects: e.target.value }))}
                          disabled={!editing}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Değerlendirme (1-5)
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="5"
                          step="0.1"
                          value={profileData.rating}
                          onChange={(e) => setProfileData(prev => ({ ...prev, rating: e.target.value }))}
                          disabled={!editing}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Yetenekler
                        </label>
                        <input
                          type="text"
                          value={profileData.skills_text}
                          onChange={(e) => setProfileData(prev => ({ ...prev, skills_text: e.target.value }))}
                          disabled={!editing}
                          placeholder="React, Node.js, Python"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Hakkımda
                      </label>
                      <div className="relative">
                        <textarea
                          value={profileData.bio}
                          onChange={(e) => setProfileData(prev => ({ ...prev, bio: e.target.value }))}
                          disabled={!editing}
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                          placeholder="Kendiniz hakkında kısa bir açıklama yazın..."
                        />
                        {editing && (
                          <button
                            type="button"
                            onClick={handleBeautifyBio}
                            disabled={!profileData.bio.trim() || aiLoading}
                            className="absolute top-2 right-2 px-3 py-1 bg-purple-600 text-white text-sm rounded hover:bg-purple-700 disabled:bg-gray-400 transition-colors"
                          >
                            {aiLoading ? '🤖 İşleniyor...' : '🤖 AI ile Güzelleştir'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Website
                        </label>
                        <input
                          type="url"
                          value={profileData.website}
                          onChange={(e) => setProfileData(prev => ({ ...prev, website: e.target.value }))}
                          disabled={!editing}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          LinkedIn
                        </label>
                        <input
                          type="url"
                          value={profileData.linkedin}
                          onChange={(e) => setProfileData(prev => ({ ...prev, linkedin: e.target.value }))}
                          disabled={!editing}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          GitHub
                        </label>
                        <input
                          type="url"
                          value={profileData.github}
                          onChange={(e) => setProfileData(prev => ({ ...prev, github: e.target.value }))}
                          disabled={!editing}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                        />
                      </div>
                    </div>

                    {editing && (
                      <div className="flex justify-end space-x-4">
                        <button
                          type="button"
                          onClick={() => setEditing(false)}
                          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          İptal
                        </button>
                        <button
                          type="submit"
                          disabled={loading}
                          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                        >
                          {loading ? 'Kaydediliyor...' : 'Kaydet'}
                        </button>
                      </div>
                    )}
                  </form>
                </motion.div>
              )}

              {activeTab === 'portfolio' && (
                <motion.div
                  key="portfolio"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">Portfolyo</h2>
                      <p className="text-gray-600">Projelerinizi sergileyin</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('portfolio-add')}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      + Yeni Proje
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {portfolio.map((item) => (
                      <div key={item.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                        <div className="h-48 bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-500">Proje Görseli</span>
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                          <p className="text-gray-600 text-sm mb-3">{item.description}</p>
                          <div className="flex flex-wrap gap-1 mb-3">
                            {item.technologies.map((tech, index) => (
                              <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                {tech}
                              </span>
                            ))}
                          </div>
                          <a
                            href={item.project_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                          >
                            Projeyi Görüntüle →
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'portfolio-add' && (
                <motion.div
                  key="portfolio-add"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">Yeni Proje Ekle</h2>
                      <p className="text-gray-600">Portfolyonuza yeni proje ekleyin</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('portfolio')}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      ← Geri Dön
                    </button>
                  </div>

                  <form onSubmit={handleAddPortfolio} className="bg-white border border-gray-200 rounded-lg p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Proje Başlığı *
                        </label>
                        <input
                          type="text"
                          required
                          value={portfolioData.title}
                          onChange={(e) => setPortfolioData(prev => ({ ...prev, title: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Proje başlığını girin"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Proje URL'si
                        </label>
                        <input
                          type="url"
                          value={portfolioData.project_url}
                          onChange={(e) => setPortfolioData(prev => ({ ...prev, project_url: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="https://example.com"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Proje Açıklaması *
                        </label>
                        <textarea
                          required
                          rows={4}
                          value={portfolioData.description}
                          onChange={(e) => setPortfolioData(prev => ({ ...prev, description: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Projenizin detaylı açıklamasını girin..."
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Kullanılan Teknolojiler
                        </label>
                        <input
                          type="text"
                          value={portfolioData.technologies}
                          onChange={(e) => setPortfolioData(prev => ({ ...prev, technologies: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="React, Node.js, MongoDB (virgülle ayırın)"
                        />
                        <p className="text-sm text-gray-500 mt-1">
                          Kullanılan teknolojileri virgülle ayırarak girin
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end space-x-4 mt-6">
                      <button
                        type="button"
                        onClick={() => setActiveTab('portfolio')}
                        className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        İptal
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Proje Ekle
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}

              {activeTab === 'experience' && (
                <motion.div
                  key="experience"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">Deneyim</h2>
                      <p className="text-gray-600">İş deneyimlerinizi ekleyin</p>
                    </div>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      + Yeni Deneyim
                    </button>
                  </div>

                  <div className="space-y-4">
                    {experiences.map((exp) => (
                      <div key={exp.id} className="bg-white border border-gray-200 rounded-lg p-6">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-gray-900">{exp.title}</h3>
                            <p className="text-blue-600 font-medium">{exp.company}</p>
                            <p className="text-gray-500 text-sm">
                              {exp.start_date} - {exp.is_current ? 'Günümüz' : exp.end_date}
                            </p>
                          </div>
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                            {exp.is_current ? 'Aktif' : 'Tamamlandı'}
                          </span>
                        </div>
                        <p className="text-gray-600 mt-3">{exp.description}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'settings' && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Hesap Ayarları</h2>
                    <p className="text-gray-600">Hesap güvenliği ve bildirim ayarları</p>
                  </div>

                  <form onSubmit={handleChangePassword} className="space-y-6">
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Şifre Değiştir</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Mevcut Şifre
                          </label>
                          <input
                            type="password"
                            value={settingsData.current_password}
                            onChange={(e) => setSettingsData(prev => ({ ...prev, current_password: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Yeni Şifre
                          </label>
                          <input
                            type="password"
                            value={settingsData.new_password}
                            onChange={(e) => setSettingsData(prev => ({ ...prev, new_password: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Yeni Şifre (Tekrar)
                          </label>
                          <input
                            type="password"
                            value={settingsData.confirm_password}
                            onChange={(e) => setSettingsData(prev => ({ ...prev, confirm_password: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Şifreyi Değiştir
                      </button>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Bildirim Ayarları</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-gray-900">E-posta Bildirimleri</h4>
                            <p className="text-gray-600 text-sm">Yeni mesajlar ve proje güncellemeleri için e-posta al</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={settingsData.email_notifications}
                              onChange={(e) => setSettingsData(prev => ({ ...prev, email_notifications: e.target.checked }))}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-gray-900">Proje Bildirimleri</h4>
                            <p className="text-gray-600 text-sm">Yeni proje teklifleri ve güncellemeler için bildirim al</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={settingsData.project_notifications}
                              onChange={(e) => setSettingsData(prev => ({ ...prev, project_notifications: e.target.checked }))}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>
                      </div>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
} 