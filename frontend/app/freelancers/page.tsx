'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { getApiUrl } from '../../utils/api';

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

export default function Freelancers() {
  const [freelancers, setFreelancers] = useState<Freelancer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('rating');
  
  // Mock skills - gerçek uygulamada backend'den gelecek
  const allSkills = ['React', 'Node.js', 'Python', 'JavaScript', 'TypeScript', 'Vue.js', 'Angular', 'PHP', 'Laravel', 'Django', 'Flask', 'MongoDB', 'PostgreSQL', 'MySQL', 'AWS', 'Docker', 'Kubernetes', 'Git', 'UI/UX', 'Graphic Design', 'Mobile Development', 'WordPress'];

  useEffect(() => {
    fetchFreelancers();
  }, []);

  const fetchFreelancers = async () => {
    try {
      const response = await fetch(getApiUrl('freelancers/'));
      if (response.ok) {
        const data = await response.json();
        setFreelancers(data.freelancers || data);
      } else {
        setError('Freelancer\'lar yüklenemedi');
      }
    } catch (err) {
      setError('Bağlantı hatası');
    } finally {
      setLoading(false);
    }
  };

  const filteredFreelancers = freelancers.filter(freelancer => {
    const matchesSearch = freelancer.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         freelancer.bio.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         freelancer.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  const sortedFreelancers = [...filteredFreelancers].sort((a, b) => {
    switch (sortBy) {
      case 'rating':
        return b.avg_rating - a.avg_rating;
      case 'reviews':
        return b.total_reviews - a.total_reviews;
      case 'newest':
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Freelancer'lar</h1>
            <p className="text-xl text-gray-600">Projeleriniz için en iyi freelancer'ları bulun</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Arama</label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="İsim, konum veya beceri ara..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sıralama</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="rating">En Yüksek Puan</option>
                  <option value="projects">En Çok Proje</option>
                  <option value="rate">En Düşük Ücret</option>
                  <option value="newest">En Yeni</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Beceriler</label>
                <select
                  multiple
                  value={selectedSkills}
                  onChange={(e) => setSelectedSkills(Array.from(e.target.selectedOptions, option => option.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {allSkills.map(skill => (
                    <option key={skill} value={skill}>{skill}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedFreelancers.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Freelancer bulunamadı</h3>
                <p className="text-gray-600">Arama kriterlerinizi değiştirmeyi deneyin</p>
              </div>
            ) : (
              sortedFreelancers.map((freelancer, index) => (
                <motion.div
                  key={freelancer.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="h-12 w-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-semibold text-lg">
                            {freelancer.full_name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{freelancer.full_name}</h3>
                          <p className="text-sm text-gray-600">{freelancer.location}</p>
                        </div>
                      </div>
                      {freelancer.is_verified && (
                        <div className="text-blue-600">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>

                    <p className="text-gray-600 mb-4 line-clamp-3">{freelancer.bio}</p>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {(freelancer.skills || []).slice(0, 3).map((skill, skillIndex) => (
                        <span
                          key={skillIndex}
                          className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                        >
                          {skill}
                        </span>
                      ))}
                      {(freelancer.skills || []).length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                          +{(freelancer.skills || []).length - 3} daha
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-4 text-center">
                      <div>
                        <p className="text-lg font-semibold text-gray-900">{(freelancer.average_rating || freelancer.avg_rating || 0).toFixed(1)}</p>
                        <p className="text-xs text-gray-600">Puan</p>
                      </div>
                      <div>
                        <p className="text-lg font-semibold text-gray-900">{freelancer.completed_projects || freelancer.total_reviews || 0}</p>
                        <p className="text-xs text-gray-600">Proje</p>
                      </div>
                      <div>
                        <p className="text-lg font-semibold text-gray-900">${freelancer.hourly_rate || 0}</p>
                        <p className="text-xs text-gray-600">/saat</p>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Link
                        href={`/freelancers/${freelancer.id}`}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Profili Gör
                      </Link>
                      <Link
                        href={`/messages?user=${freelancer.id}`}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Mesaj
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
} 