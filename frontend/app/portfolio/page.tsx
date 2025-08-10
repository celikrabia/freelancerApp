'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import useAuth from '../../hooks/useAuth';

interface Portfolio {
  id: number;
  user_id: number;
  title: string;
  description: string;
  skills: string[];
  experience_years: number;
  hourly_rate: number;
  total_earnings: number;
  completed_projects: number;
  rating: number;
  total_reviews: number;
  cv_url?: string;
  avatar_url?: string;
  location?: string;
  bio?: string;
  education?: Education[];
  work_experience?: WorkExperience[];
  certifications?: Certification[];
  languages?: Language[];
  social_links?: SocialLinks;
}

interface Education {
  id: number;
  institution: string;
  degree: string;
  field: string;
  start_date: string;
  end_date?: string;
  description?: string;
}

interface WorkExperience {
  id: number;
  company: string;
  position: string;
  start_date: string;
  end_date?: string;
  description: string;
  achievements?: string[];
}

interface Certification {
  id: number;
  name: string;
  issuer: string;
  issue_date: string;
  expiry_date?: string;
  credential_url?: string;
}

interface Language {
  name: string;
  level: 'basic' | 'intermediate' | 'fluent' | 'native';
}

interface SocialLinks {
  linkedin?: string;
  github?: string;
  website?: string;
  twitter?: string;
}

interface Project {
  id: number;
  title: string;
  description: string;
  client_name: string;
  budget: number;
  completed_at: string;
  rating: number;
  review?: string;
  skills_used: string[];
  status: 'completed' | 'in_progress' | 'cancelled';
}

export default function Portfolio() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Edit form state
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    bio: '',
    location: '',
    experience_years: 0,
    hourly_rate: 0,
    skills: [] as string[],
    education: [] as Education[],
    work_experience: [] as WorkExperience[],
    certifications: [] as Certification[],
    languages: [] as Language[],
    social_links: {} as SocialLinks
  });

  // Individual edit states for different sections
  const [newExperience, setNewExperience] = useState({
    position: '',
    company: '',
    start_date: '',
    end_date: '',
    description: '',
    achievements: ''
  });

  const [newEducation, setNewEducation] = useState({
    institution: '',
    degree: '',
    field: '',
    start_date: '',
    end_date: '',
    description: ''
  });

  const [newCertification, setNewCertification] = useState({
    name: '',
    issuer: '',
    issue_date: '',
    expiry_date: '',
    credential_url: ''
  });

  const fetchPortfolio = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://127.0.0.1:8001/api/v1/portfolio/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setPortfolio(data);
      } else if (response.status === 404) {
        // Portfolio yoksa oluştur
        createPortfolio();
      } else {
        setError('Portföy yüklenirken hata oluştu');
      }
    } catch (err) {
      setError('Bağlantı hatası');
    } finally {
      setLoading(false);
    }
  }, []);

  const createPortfolio = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://127.0.0.1:8001/api/v1/portfolio/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: `${user?.full_name} Portfolio`,
          description: 'Profesyonel portföyüm',
          skills: [],
          experience_years: 0,
          hourly_rate: 0
        })
      });

      if (response.ok) {
        const data = await response.json();
        setPortfolio(data);
      }
    } catch (err) {
      console.error('Portfolio creation error:', err);
    }
  }, [user?.full_name]);

  const fetchProjects = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://127.0.0.1:8001/api/v1/portfolio/projects`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setProjects(data || []);
      } else {
        console.error('Projects fetch error:', response.status);
        setProjects([]);
      }
    } catch (err) {
      console.error('Projects fetch error:', err);
      setProjects([]);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (isAuthenticated) {
      fetchPortfolio();
      fetchProjects();
    }
  }, [isAuthenticated, router, fetchPortfolio, fetchProjects]);

  const getExperienceLevel = (years: number) => {
    if (years < 1) return 'Yeni Başlayan';
    if (years < 3) return 'Deneyimli';
    if (years < 5) return 'Uzman';
    return 'Kıdemli Uzman';
  };

  const getLanguageLevel = (level: string) => {
    switch (level) {
      case 'basic': return 'Temel';
      case 'intermediate': return 'Orta';
      case 'fluent': return 'İyi';
      case 'native': return 'Ana Dil';
      default: return level;
    }
  };

  const handleEditSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://127.0.0.1:8001/api/v1/portfolio/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editForm)
      });

      if (response.ok) {
        const updatedPortfolio = await response.json();
        setPortfolio(updatedPortfolio);
        setIsEditing(false);
        setError('');
      } else {
        setError('Portföy güncellenirken hata oluştu');
      }
    } catch (err) {
      setError('Bağlantı hatası');
    } finally {
      setSaving(false);
    }
  };

  const handleEditCancel = () => {
    setIsEditing(false);
    // Reset form to original values
    if (portfolio) {
      setEditForm({
        title: portfolio.title,
        description: portfolio.description || '',
        bio: portfolio.bio || '',
        location: portfolio.location || '',
        experience_years: portfolio.experience_years,
        hourly_rate: portfolio.hourly_rate,
        skills: portfolio.skills || [],
        education: portfolio.education || [],
        work_experience: portfolio.work_experience || [],
        certifications: portfolio.certifications || [],
        languages: portfolio.languages || [],
        social_links: portfolio.social_links || {}
      });
    }
  };

  const handleEditStart = () => {
    if (portfolio) {
      setEditForm({
        title: portfolio.title,
        description: portfolio.description || '',
        bio: portfolio.bio || '',
        location: portfolio.location || '',
        experience_years: portfolio.experience_years,
        hourly_rate: portfolio.hourly_rate,
        skills: portfolio.skills || [],
        education: portfolio.education || [],
        work_experience: portfolio.work_experience || [],
        certifications: portfolio.certifications || [],
        languages: portfolio.languages || [],
        social_links: portfolio.social_links || {}
      });
      setIsEditing(true);
    }
  };

  const handleAddExperience = () => {
    const newExp = {
      id: Date.now(),
      position: newExperience.position,
      company: newExperience.company,
      start_date: newExperience.start_date,
      end_date: newExperience.end_date || undefined,
      description: newExperience.description,
      achievements: newExperience.achievements ? newExperience.achievements.split('\n').filter(a => a.trim()) : []
    };
    
    setEditForm(prev => ({
      ...prev,
      work_experience: [...prev.work_experience, newExp]
    }));
    
    setNewExperience({
      position: '',
      company: '',
      start_date: '',
      end_date: '',
      description: '',
      achievements: ''
    });
  };

  const handleAddEducation = () => {
    const newEdu = {
      id: Date.now(),
      institution: newEducation.institution,
      degree: newEducation.degree,
      field: newEducation.field,
      start_date: newEducation.start_date,
      end_date: newEducation.end_date || undefined,
      description: newEducation.description
    };
    
    setEditForm(prev => ({
      ...prev,
      education: [...prev.education, newEdu]
    }));
    
    setNewEducation({
      institution: '',
      degree: '',
      field: '',
      start_date: '',
      end_date: '',
      description: ''
    });
  };

  const handleAddCertification = () => {
    const newCert = {
      id: Date.now(),
      name: newCertification.name,
      issuer: newCertification.issuer,
      issue_date: newCertification.issue_date,
      expiry_date: newCertification.expiry_date || undefined,
      credential_url: newCertification.credential_url
    };
    
    setEditForm(prev => ({
      ...prev,
      certifications: [...prev.certifications, newCert]
    }));
    
    setNewCertification({
      name: '',
      issuer: '',
      issue_date: '',
      expiry_date: '',
      credential_url: ''
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">Portföy yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Hata Oluştu</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={fetchPortfolio}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Tekrar Dene
          </button>
        </div>
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-blue-600 text-6xl mb-4">📄</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Portföy Oluşturun</h1>
          <p className="text-gray-600 mb-6">İlk portföyünüzü oluşturmak için tıklayın</p>
          <button
            onClick={createPortfolio}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Portföy Oluştur
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="h-16 w-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                {portfolio.avatar_url ? (
                  <img src={portfolio.avatar_url} alt="Avatar" className="h-16 w-16 rounded-full object-cover" />
                ) : (
                  <span className="text-white font-semibold text-2xl">
                    {user?.full_name?.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{portfolio.title}</h1>
                <p className="text-gray-600">{getExperienceLevel(portfolio.experience_years)} • {portfolio.location || 'Konum belirtilmemiş'}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {isEditing ? (
                <>
                  <button
                    onClick={handleEditSave}
                    disabled={saving}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    {saving ? 'Kaydediliyor...' : 'Kaydet'}
                  </button>
                  <button
                    onClick={handleEditCancel}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    İptal
                  </button>
                </>
              ) : (
                <button
                  onClick={handleEditStart}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Düzenle
                </button>
              )}
              <Link
                href="/dashboard"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Stats Card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="bg-white rounded-xl shadow-sm border p-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">İstatistikler</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Deneyim</span>
                  <span className="text-sm font-semibold text-gray-900">{portfolio.experience_years} yıl</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Saatlik Ücret</span>
                  <span className="text-sm font-semibold text-gray-900">${portfolio.hourly_rate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Toplam Kazanç</span>
                  <span className="text-sm font-semibold text-gray-900">${portfolio.total_earnings.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Tamamlanan Proje</span>
                  <span className="text-sm font-semibold text-gray-900">{portfolio.completed_projects}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Değerlendirme</span>
                  <div className="flex items-center">
                    <div className="flex text-yellow-400 mr-2">
                      {[...Array(5)].map((_, i) => (
                        <svg
                          key={i}
                          className={`w-4 h-4 ${i < Math.floor(portfolio.rating) ? 'fill-current' : 'fill-gray-300'}`}
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <span className="text-sm text-gray-600">({portfolio.total_reviews})</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Skills */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white rounded-xl shadow-sm border p-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Yetenekler</h3>
              <div className="flex flex-wrap gap-2">
                {portfolio.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Languages */}
            {portfolio.languages && portfolio.languages.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="bg-white rounded-xl shadow-sm border p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Diller</h3>
                <div className="space-y-2">
                  {portfolio.languages.map((lang, index) => (
                    <div key={index} className="flex justify-between">
                      <span className="text-sm text-gray-700">{lang.name}</span>
                      <span className="text-sm text-gray-500">{getLanguageLevel(lang.level)}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Social Links */}
            {portfolio.social_links && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="bg-white rounded-xl shadow-sm border p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Sosyal Medya</h3>
                <div className="space-y-2">
                  {portfolio.social_links.linkedin && (
                    <a href={portfolio.social_links.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center text-blue-600 hover:text-blue-700">
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                      </svg>
                      LinkedIn
                    </a>
                  )}
                  {portfolio.social_links.github && (
                    <a href={portfolio.social_links.github} target="_blank" rel="noopener noreferrer" className="flex items-center text-gray-700 hover:text-gray-800">
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                      </svg>
                      GitHub
                    </a>
                  )}
                  {portfolio.social_links.website && (
                    <a href={portfolio.social_links.website} target="_blank" rel="noopener noreferrer" className="flex items-center text-green-600 hover:text-green-700">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9" />
                      </svg>
                      Website
                    </a>
                  )}
                </div>
              </motion.div>
            )}
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
            {/* Tabs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="bg-white rounded-xl shadow-sm border"
            >
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6">
                  {['overview', 'projects', 'experience', 'education', 'certifications'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`py-4 px-1 border-b-2 font-medium text-sm ${
                        activeTab === tab
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {tab === 'overview' && 'Genel Bakış'}
                      {tab === 'projects' && 'Projeler'}
                      {tab === 'experience' && 'Deneyim'}
                      {tab === 'education' && 'Eğitim'}
                      {tab === 'certifications' && 'Sertifikalar'}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="p-6">
                <AnimatePresence mode="wait">
                  {activeTab === 'overview' && (
                    <motion.div
                      key="overview"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">Hakkımda</h2>
                      
                      {isEditing ? (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Başlık
                            </label>
                                                         <input
                               type="text"
                               value={editForm.title}
                               onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                               placeholder="Portföy başlığınız"
                               title="Portföy başlığı"
                             />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Açıklama
                            </label>
                                                         <textarea
                               value={editForm.description}
                               onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                               rows={3}
                               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                               placeholder="Portföy açıklamanız"
                               title="Portföy açıklaması"
                             />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Hakkımda
                            </label>
                            <textarea
                              value={editForm.bio}
                              onChange={(e) => setEditForm({...editForm, bio: e.target.value})}
                              rows={4}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Kendiniz hakkında bilgi verin..."
                            />
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Konum
                              </label>
                                                           <input
                               type="text"
                               value={editForm.location}
                               onChange={(e) => setEditForm({...editForm, location: e.target.value})}
                               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                               placeholder="Şehir, Ülke"
                               title="Konum"
                             />
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Deneyim (Yıl)
                              </label>
                                                           <input
                               type="number"
                               value={editForm.experience_years}
                               onChange={(e) => setEditForm({...editForm, experience_years: parseInt(e.target.value) || 0})}
                               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                               placeholder="0"
                               title="Deneyim yılı"
                             />
                            </div>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Saatlik Ücret ($)
                            </label>
                                                         <input
                               type="number"
                               value={editForm.hourly_rate}
                               onChange={(e) => setEditForm({...editForm, hourly_rate: parseFloat(e.target.value) || 0})}
                               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                               placeholder="0"
                               title="Saatlik ücret"
                             />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Yetenekler (virgülle ayırın)
                            </label>
                            <input
                              type="text"
                              value={editForm.skills.join(', ')}
                              onChange={(e) => setEditForm({...editForm, skills: e.target.value.split(',').map(s => s.trim()).filter(s => s)})}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="JavaScript, React, Node.js"
                            />
                          </div>
                        </div>
                      ) : (
                        <p className="text-gray-700 leading-relaxed mb-6">
                          {portfolio.bio || 'Henüz bir bio eklenmemiş.'}
                        </p>
                      )}
                      
                      {portfolio.cv_url && (
                        <div className="mt-6">
                          <a
                            href={portfolio.cv_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            CV'yi İndir
                          </a>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {activeTab === 'projects' && (
                    <motion.div
                      key="projects"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <h2 className="text-2xl font-bold text-gray-900 mb-6">Tamamlanan Projeler</h2>
                      <div className="space-y-6">
                        {projects.map((project) => (
                          <div key={project.id} className="border rounded-lg p-6">
                            <div className="flex items-start justify-between mb-4">
                              <div>
                                <h3 className="text-lg font-semibold text-gray-900">{project.title}</h3>
                                <p className="text-sm text-gray-600">{project.client_name}</p>
                              </div>
                              <div className="text-right">
                                <div className="text-lg font-bold text-blue-600">${project.budget.toLocaleString()}</div>
                                <div className="text-sm text-gray-500">
                                  {new Date(project.completed_at).toLocaleDateString('tr-TR')}
                                </div>
                              </div>
                            </div>
                            <p className="text-gray-700 mb-4">{project.description}</p>
                            <div className="flex items-center justify-between">
                              <div className="flex flex-wrap gap-2">
                                {project.skills_used.map((skill, index) => (
                                  <span
                                    key={index}
                                    className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                              <div className="flex items-center">
                                <div className="flex text-yellow-400 mr-2">
                                  {[...Array(5)].map((_, i) => (
                                    <svg
                                      key={i}
                                      className={`w-4 h-4 ${i < project.rating ? 'fill-current' : 'fill-gray-300'}`}
                                      viewBox="0 0 20 20"
                                    >
                                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                  ))}
                                </div>
                                <span className="text-sm text-gray-600">{project.rating}/5</span>
                              </div>
                            </div>
                            {project.review && (
                              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-700 italic">"{project.review}"</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'experience' && (
                    <motion.div
                      key="experience"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <h2 className="text-2xl font-bold text-gray-900 mb-6">İş Deneyimi</h2>
                      
                      {isEditing ? (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Pozisyon
                            </label>
                            <input
                              type="text"
                              value={newExperience.position}
                              onChange={(e) => setNewExperience(prev => ({ ...prev, position: e.target.value }))}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Örn: Senior Frontend Developer"
                              title="Pozisyon"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Şirket
                            </label>
                            <input
                              type="text"
                              value={newExperience.company}
                              onChange={(e) => setNewExperience(prev => ({ ...prev, company: e.target.value }))}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Örn: Google Inc."
                              title="Şirket"
                            />
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Başlangıç Tarihi
                              </label>
                              <input
                                type="date"
                                value={newExperience.start_date}
                                onChange={(e) => setNewExperience(prev => ({ ...prev, start_date: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                title="Başlangıç tarihi"
                              />
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Bitiş Tarihi (Opsiyonel)
                              </label>
                              <input
                                type="date"
                                value={newExperience.end_date}
                                onChange={(e) => setNewExperience(prev => ({ ...prev, end_date: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                title="Bitiş tarihi"
                              />
                            </div>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Açıklama
                            </label>
                            <textarea
                              rows={4}
                              value={newExperience.description}
                              onChange={(e) => setNewExperience(prev => ({ ...prev, description: e.target.value }))}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="İş deneyiminiz hakkında detaylar..."
                              title="Açıklama"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Başarılar (Opsiyonel)
                            </label>
                            <textarea
                              rows={3}
                              value={newExperience.achievements}
                              onChange={(e) => setNewExperience(prev => ({ ...prev, achievements: e.target.value }))}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Her satıra bir başarı yazın..."
                              title="Başarılar"
                            />
                          </div>
                          
                          <button
                            onClick={handleAddExperience}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            Deneyim Ekle
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {portfolio.work_experience && portfolio.work_experience.length > 0 ? (
                            portfolio.work_experience.map((exp) => (
                              <div key={exp.id} className="border-l-4 border-blue-500 pl-6">
                                <div className="flex items-start justify-between mb-2">
                                  <h3 className="text-lg font-semibold text-gray-900">{exp.position}</h3>
                                  <span className="text-sm text-gray-500">
                                    {new Date(exp.start_date).getFullYear()} - {exp.end_date ? new Date(exp.end_date).getFullYear() : 'Devam Ediyor'}
                                  </span>
                                </div>
                                <p className="text-blue-600 font-medium mb-2">{exp.company}</p>
                                <p className="text-gray-700 mb-3">{exp.description}</p>
                                {exp.achievements && (
                                  <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                                    {exp.achievements.map((achievement, index) => (
                                      <li key={index}>{achievement}</li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-8">
                              <div className="text-gray-400 text-4xl mb-4">💼</div>
                              <h3 className="text-lg font-semibold text-gray-900 mb-2">Henüz deneyim eklenmemiş</h3>
                              <p className="text-gray-600">İş deneyimlerinizi eklemek için düzenleme moduna geçin</p>
                            </div>
                          )}
                        </div>
                      )}
                    </motion.div>
                  )}

                  {activeTab === 'education' && (
                    <motion.div
                      key="education"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <h2 className="text-2xl font-bold text-gray-900 mb-6">Eğitim</h2>
                      
                      {isEditing ? (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Derece
                            </label>
                            <input
                              type="text"
                              value={newEducation.degree}
                              onChange={(e) => setNewEducation(prev => ({ ...prev, degree: e.target.value }))}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Örn: Lisans, Yüksek Lisans"
                              title="Derece"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Kurum
                            </label>
                            <input
                              type="text"
                              value={newEducation.institution}
                              onChange={(e) => setNewEducation(prev => ({ ...prev, institution: e.target.value }))}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Örn: İstanbul Teknik Üniversitesi"
                              title="Kurum"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Alan
                            </label>
                            <input
                              type="text"
                              value={newEducation.field}
                              onChange={(e) => setNewEducation(prev => ({ ...prev, field: e.target.value }))}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Örn: Bilgisayar Mühendisliği"
                              title="Alan"
                            />
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Başlangıç Tarihi
                              </label>
                              <input
                                type="date"
                                value={newEducation.start_date}
                                onChange={(e) => setNewEducation(prev => ({ ...prev, start_date: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                title="Başlangıç tarihi"
                              />
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Bitiş Tarihi (Opsiyonel)
                              </label>
                              <input
                                type="date"
                                value={newEducation.end_date}
                                onChange={(e) => setNewEducation(prev => ({ ...prev, end_date: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                title="Bitiş tarihi"
                              />
                            </div>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Açıklama (Opsiyonel)
                            </label>
                            <textarea
                              rows={3}
                              value={newEducation.description}
                              onChange={(e) => setNewEducation(prev => ({ ...prev, description: e.target.value }))}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Eğitim hakkında ek bilgiler..."
                              title="Açıklama"
                            />
                          </div>
                          
                          <button
                            onClick={handleAddEducation}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            Eğitim Ekle
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {portfolio.education && portfolio.education.length > 0 ? (
                            portfolio.education.map((edu) => (
                              <div key={edu.id} className="border rounded-lg p-6">
                                <div className="flex items-start justify-between mb-2">
                                  <h3 className="text-lg font-semibold text-gray-900">{edu.degree}</h3>
                                  <span className="text-sm text-gray-500">
                                    {new Date(edu.start_date).getFullYear()} - {edu.end_date ? new Date(edu.end_date).getFullYear() : 'Devam Ediyor'}
                                  </span>
                                </div>
                                <p className="text-blue-600 font-medium mb-2">{edu.institution}</p>
                                <p className="text-gray-700 mb-2">{edu.field}</p>
                                {edu.description && (
                                  <p className="text-sm text-gray-600">{edu.description}</p>
                                )}
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-12">
                              <div className="text-gray-400 text-6xl mb-4">🎓</div>
                              <h3 className="text-xl font-semibold text-gray-900 mb-2">Henüz eğitim bilgisi eklenmemiş</h3>
                              <p className="text-gray-600">Eğitim bilgilerinizi eklemek için düzenleme moduna geçin</p>
                            </div>
                          )}
                        </div>
                      )}
                    </motion.div>
                  )}

                  {activeTab === 'certifications' && (
                    <motion.div
                      key="certifications"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <h2 className="text-2xl font-bold text-gray-900 mb-6">Sertifikalar</h2>
                      
                      {isEditing ? (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Sertifika Adı
                            </label>
                            <input
                              type="text"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Örn: AWS Certified Solutions Architect"
                              title="Sertifika adı"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Veren Kurum
                            </label>
                            <input
                              type="text"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Örn: Amazon Web Services"
                              title="Veren kurum"
                            />
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Verilme Tarihi
                              </label>
                              <input
                                type="date"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                title="Verilme tarihi"
                              />
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Geçerlilik Tarihi (Opsiyonel)
                              </label>
                              <input
                                type="date"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                title="Geçerlilik tarihi"
                              />
                            </div>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Sertifika URL (Opsiyonel)
                            </label>
                            <input
                              type="url"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="https://example.com/certificate"
                              title="Sertifika URL"
                            />
                          </div>
                          
                          <button
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            Sertifika Ekle
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {portfolio.certifications && portfolio.certifications.length > 0 ? (
                            portfolio.certifications.map((cert) => (
                              <div key={cert.id} className="border rounded-lg p-6">
                                <div className="flex items-start justify-between mb-2">
                                  <h3 className="text-lg font-semibold text-gray-900">{cert.name}</h3>
                                  <span className="text-sm text-gray-500">
                                    {new Date(cert.issue_date).toLocaleDateString('tr-TR')}
                                  </span>
                                </div>
                                <p className="text-blue-600 font-medium mb-2">{cert.issuer}</p>
                                {cert.expiry_date && (
                                  <p className="text-sm text-gray-600 mb-2">
                                    Geçerlilik: {new Date(cert.expiry_date).toLocaleDateString('tr-TR')}
                                  </p>
                                )}
                                {cert.credential_url && (
                                  <a
                                    href={cert.credential_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-700 text-sm"
                                  >
                                    Sertifikayı Görüntüle →
                                  </a>
                                )}
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-12">
                              <div className="text-gray-400 text-6xl mb-4">🏆</div>
                              <h3 className="text-xl font-semibold text-gray-900 mb-2">Henüz sertifika eklenmemiş</h3>
                              <p className="text-gray-600">Sertifikalarınızı eklemek için düzenleme moduna geçin</p>
                            </div>
                          )}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
} 