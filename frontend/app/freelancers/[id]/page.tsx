'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { AnimatePresence } from 'framer-motion';

interface Freelancer {
  id: number;
  full_name: string;
  email: string;
  location: string;
  bio: string;
  is_verified: boolean;
  avg_rating: number;
  total_reviews: number;
  portfolio: any;
  created_at: string;
  skills?: string[];
  average_rating?: number;
  completed_projects?: number;
  hourly_rate?: number;
}

interface Review {
  id: number;
  rating: number;
  comment: string;
  reviewer_name: string;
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

export default function FreelancerDetail() {
  const params = useParams();
  const freelancerId = params.id;
  
  const [freelancer, setFreelancer] = useState<Freelancer | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [portfolio, setPortfolio] = useState<Portfolio[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (freelancerId) {
      fetchFreelancerDetails();
    }
  }, [freelancerId]);

  const fetchFreelancerDetails = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:8001/api/v1/freelancers/${freelancerId}`);
      
      if (response.ok) {
        const data = await response.json();
        setFreelancer(data);
        
        // Mock data for reviews and portfolio
        setReviews([
          {
            id: 1,
            rating: 5,
            comment: "Harika bir iş çıkardı, çok profesyonel ve zamanında teslim etti.",
            reviewer_name: "Ahmet Yılmaz",
            created_at: "2024-01-15"
          },
          {
            id: 2,
            rating: 4,
            comment: "Kaliteli iş, iletişim kurması da çok iyiydi.",
            reviewer_name: "Fatma Demir",
            created_at: "2024-01-10"
          }
        ]);
        
        setPortfolio([
          {
            id: 1,
            title: "E-Ticaret Platformu",
            description: "React ve Node.js ile geliştirilmiş modern e-ticaret platformu",
            image_url: "/api/placeholder/300/200",
            project_url: "https://example.com",
            technologies: ["React", "Node.js", "MongoDB"],
            created_at: "2024-01-15"
          },
          {
            id: 2,
            title: "Mobil Uygulama",
            description: "React Native ile geliştirilmiş cross-platform mobil uygulama",
            image_url: "/api/placeholder/300/200",
            project_url: "https://example.com",
            technologies: ["React Native", "Firebase", "Redux"],
            created_at: "2024-01-10"
          }
        ]);
      } else {
        setError('Freelancer bulunamadı');
      }
    } catch (err) {
      console.error('Freelancer fetch error:', err);
      setError('Bağlantı hatası');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">Profil yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error || !freelancer) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Hata</h1>
          <p className="text-gray-600 mb-4">{error || 'Freelancer bulunamadı'}</p>
          <Link
            href="/freelancers"
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Freelancer'lara Dön
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/freelancers"
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Freelancer'lara Dön
          </Link>
          
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center space-x-6">
              <div className="h-20 w-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold text-2xl">
                  {freelancer.full_name.charAt(0).toUpperCase()}
                </span>
              </div>
              
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">{freelancer.full_name}</h1>
                  {freelancer.is_verified && (
                    <div className="text-blue-600">
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>
                
                <p className="text-gray-600 mb-2">{freelancer.location}</p>
                <p className="text-gray-700">{freelancer.bio}</p>
              </div>
              
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">
                  ${freelancer.hourly_rate || 0}/saat
                </div>
                <div className="flex items-center justify-center mt-2">
                  <div className="flex items-center">
                    <span className="text-yellow-400">★</span>
                    <span className="ml-1 text-gray-700">
                      {(freelancer.average_rating || freelancer.avg_rating || 0).toFixed(1)}
                    </span>
                  </div>
                  <span className="text-gray-500 ml-2">
                    ({freelancer.total_reviews || 0} değerlendirme)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'overview', name: 'Genel Bakış', icon: '👤' },
                { id: 'portfolio', name: 'Portfolyo', icon: '💼' },
                { id: 'reviews', name: 'Değerlendirmeler', icon: '⭐' },
                { id: 'contact', name: 'İletişim', icon: '📞' }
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
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">İstatistikler</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Tamamlanan Proje</span>
                          <span className="font-semibold">{freelancer.completed_projects || freelancer.total_reviews || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Ortalama Puan</span>
                          <span className="font-semibold">{(freelancer.average_rating || freelancer.avg_rating || 0).toFixed(1)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Saatlik Ücret</span>
                          <span className="font-semibold">${freelancer.hourly_rate || 0}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Yetenekler</h3>
                      <div className="flex flex-wrap gap-2">
                        {(freelancer.skills || []).map((skill, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Üyelik</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Üyelik Tarihi</span>
                          <span className="font-semibold">
                            {new Date(freelancer.created_at).toLocaleDateString('tr-TR')}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Durum</span>
                          <span className="font-semibold text-green-600">Aktif</span>
                        </div>
                      </div>
                    </div>
                  </div>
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
                  <h2 className="text-xl font-semibold text-gray-900">Portfolyo</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

              {activeTab === 'reviews' && (
                <motion.div
                  key="reviews"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <h2 className="text-xl font-semibold text-gray-900">Değerlendirmeler</h2>
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div key={review.id} className="bg-gray-50 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="h-10 w-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                              <span className="text-white font-semibold">
                                {review.reviewer_name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{review.reviewer_name}</h4>
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <span
                                    key={i}
                                    className={`text-sm ${i < review.rating ? 'text-yellow-400' : 'text-gray-300'}`}
                                  >
                                    ★
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                          <span className="text-gray-500 text-sm">
                            {new Date(review.created_at).toLocaleDateString('tr-TR')}
                          </span>
                        </div>
                        <p className="text-gray-700">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'contact' && (
                <motion.div
                  key="contact"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <h2 className="text-xl font-semibold text-gray-900">İletişim</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Mesaj Gönder</h3>
                      <Link
                        href={`/messages?user=${freelancer.id}`}
                        className="w-full px-6 py-3 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Mesaj Gönder
                      </Link>
                    </div>
                    
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">İletişim Bilgileri</h3>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3">
                          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          <span className="text-gray-700">{freelancer.email}</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span className="text-gray-700">{freelancer.location}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
} 