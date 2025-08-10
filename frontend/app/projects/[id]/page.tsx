'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import useAuth from '../../../hooks/useAuth';

interface Project {
  id: number;
  title: string;
  description: string;
  budget_min: number;
  budget_max: number;
  difficulty_level: string;
  category_id: number;
  category_name?: string;
  deadline: string;
  is_featured: boolean;
  status: string;
  created_at: string;
  client: {
    id: number;
    full_name: string;
    email: string;
    location?: string;
    rating?: number;
    total_projects?: number;
  };
  skills_required?: string[];
  attachments?: string[];
}

interface Proposal {
  id: number;
  freelancer: {
    id: number;
    full_name: string;
    email: string;
    location?: string;
    rating?: number;
    hourly_rate?: number;
  };
  proposal_text: string;
  bid_amount: number;
  estimated_days: number;
  created_at: string;
  status: string;
}

export default function ProjectDetail() {
  const params = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showProposalForm, setShowProposalForm] = useState(false);
  const [proposalData, setProposalData] = useState({
    proposal_text: '',
    bid_amount: '',
    estimated_days: ''
  });
  const [aiLoading, setAiLoading] = useState(false);

  const projectId = params.id;

  useEffect(() => {
    if (projectId) {
      fetchProject();
      fetchProposals();
    }
  }, [projectId]);

  const fetchProject = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:8001/api/v1/projects/${projectId}`);
      if (response.ok) {
        const data = await response.json();
        setProject(data);
      } else {
        setError('Proje bulunamadı');
      }
    } catch (err) {
      setError('Bağlantı hatası');
    } finally {
      setLoading(false);
    }
  };

  const fetchProposals = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:8001/api/v1/projects/${projectId}/proposals`);
      if (response.ok) {
        const data = await response.json();
        setProposals(data);
      }
    } catch (err) {
      console.error('Proposals fetch error:', err);
    }
  };

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://127.0.0.1:8001/api/v1/projects/${projectId}/proposals`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          proposal_text: proposalData.proposal_text,
          bid_amount: parseFloat(proposalData.bid_amount),
          estimated_days: parseInt(proposalData.estimated_days)
        })
      });

      if (response.ok) {
        setShowProposalForm(false);
        setProposalData({ proposal_text: '', bid_amount: '', estimated_days: '' });
        fetchProposals(); // Refresh proposals
        alert('Teklifiniz başarıyla gönderildi!');
      } else {
        const errorData = await response.json();
        alert(errorData.detail || 'Teklif gönderilirken hata oluştu');
      }
    } catch (err) {
      alert('Bağlantı hatası');
    }
  };

  // AI beautify function
  const handleBeautifyProposal = async () => {
    if (!proposalData.proposal_text.trim()) return;
    setAiLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Giriş yapmanız gerekiyor.');
        setAiLoading(false);
        return;
      }
      
      const response = await fetch('http://127.0.0.1:8001/api/v1/ai/beautify-proposal', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          proposal_text: proposalData.proposal_text,
          project_id: projectId 
        })
      });
      if (response.ok) {
        const data = await response.json();
        setProposalData(prev => ({ ...prev, proposal_text: data.optimized_text }));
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

  const formatBudget = (min: number, max: number) => {
    if (min === max) return `$${min.toLocaleString()}`;
    return `$${min.toLocaleString()} - $${max.toLocaleString()}`;
  };

  const getDifficultyColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'expert': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyText = (level: string) => {
    switch (level.toLowerCase()) {
      case 'beginner': return 'Başlangıç';
      case 'intermediate': return 'Orta';
      case 'expert': return 'Uzman';
      default: return level;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">Proje yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Proje Bulunamadı</h1>
          <p className="text-gray-600 mb-6">{error || 'Aradığınız proje mevcut değil.'}</p>
          <Link
            href="/projects"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Projelere Dön
          </Link>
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
            <div>
              <Link
                href="/projects"
                className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-2"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Projelere Dön
              </Link>
              <h1 className="text-3xl font-bold text-gray-900">{project.title}</h1>
            </div>
            {isAuthenticated && user?.user_type === 'freelancer' && (
              <button
                onClick={() => setShowProposalForm(true)}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Teklif Ver
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Project Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="bg-white rounded-xl shadow-sm border p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(project.difficulty_level)}`}>
                    {getDifficultyText(project.difficulty_level)}
                  </span>
                  {project.is_featured && (
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                      Öne Çıkan
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600">
                    {formatBudget(project.budget_min, project.budget_max)}
                  </div>
                  <div className="text-sm text-gray-500">Bütçe</div>
                </div>
              </div>

              <div className="prose max-w-none">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Proje Açıklaması</h3>
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {project.description}
                </p>
              </div>

              {project.skills_required && project.skills_required.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">Gerekli Yetenekler</h4>
                  <div className="flex flex-wrap gap-2">
                    {project.skills_required.map((skill, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>

            {/* Client Information */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white rounded-xl shadow-sm border p-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Müşteri Bilgileri</h3>
              <div className="flex items-center space-x-4">
                <div className="h-12 w-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-lg">
                    {project.client.full_name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{project.client.full_name}</h4>
                  <p className="text-sm text-gray-600">{project.client.email}</p>
                  {project.client.location && (
                    <p className="text-sm text-gray-500">📍 {project.client.location}</p>
                  )}
                  {project.client.rating && (
                    <div className="flex items-center mt-1">
                      <div className="flex text-yellow-400">
                        {[...Array(5)].map((_, i) => (
                          <svg
                            key={i}
                            className={`w-4 h-4 ${i < Math.floor(project.client.rating!) ? 'fill-current' : 'fill-gray-300'}`}
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      <span className="ml-2 text-sm text-gray-600">
                        {project.client.rating} ({project.client.total_projects || 0} proje)
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Proposals */}
            {proposals.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="bg-white rounded-xl shadow-sm border p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Teklifler ({proposals.length})
                </h3>
                <div className="space-y-4">
                  {proposals.map((proposal) => (
                    <div key={proposal.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="h-10 w-10 bg-gradient-to-r from-green-600 to-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-semibold text-sm">
                              {proposal.freelancer.full_name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">
                              {proposal.freelancer.full_name}
                            </h4>
                            <p className="text-sm text-gray-600">
                              ${proposal.bid_amount.toLocaleString()} • {proposal.estimated_days} gün
                            </p>
                          </div>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          proposal.status === 'accepted' ? 'bg-green-100 text-green-800' :
                          proposal.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {proposal.status === 'accepted' ? 'Kabul Edildi' :
                           proposal.status === 'rejected' ? 'Reddedildi' : 'Beklemede'}
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm">{proposal.proposal_text}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Project Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-white rounded-xl shadow-sm border p-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Proje Bilgileri</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500">Kategori</label>
                  <p className="text-gray-900">{project.category_name || 'Genel'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Son Tarih</label>
                  <p className="text-gray-900">
                    {new Date(project.deadline).toLocaleDateString('tr-TR')}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Oluşturulma</label>
                  <p className="text-gray-900">
                    {new Date(project.created_at).toLocaleDateString('tr-TR')}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Durum</label>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                    project.status === 'open' ? 'bg-green-100 text-green-800' :
                    project.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {project.status === 'open' ? 'Açık' :
                     project.status === 'in_progress' ? 'Devam Ediyor' : 'Tamamlandı'}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Quick Actions */}
            {isAuthenticated && user?.user_type === 'freelancer' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="bg-white rounded-xl shadow-sm border p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Hızlı İşlemler</h3>
                <div className="space-y-3">
                  <button
                    onClick={() => setShowProposalForm(true)}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Teklif Ver
                  </button>
                  <button 
                    onClick={() => router.push(`/messages?user=${project.client.id}`)}
                    className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Müşteriye Mesaj Gönder
                  </button>
                  <button className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                    Favorilere Ekle
                  </button>
                  <button className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                    Paylaş
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Proposal Modal */}
      {showProposalForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Teklif Ver</h2>
                <button
                  onClick={() => setShowProposalForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmitProposal} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Teklif Metni *
                  </label>
                  <div className="flex gap-2 items-center">
                    <textarea
                      required
                      rows={6}
                      value={proposalData.proposal_text}
                      onChange={(e) => setProposalData({ ...proposalData, proposal_text: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white placeholder-gray-400"
                      placeholder="Projeniz hakkında detaylı bilgi verin, neden sizi seçmeli, deneyimleriniz..."
                    />
                    <button
                      type="button"
                      onClick={handleBeautifyProposal}
                      disabled={!proposalData.proposal_text.trim()}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 transition-colors"
                    >
                      🤖 AI ile Güzelleştir
                    </button>
                    <button
                      type="button"
                      onClick={handleBeautifyProposal}
                      disabled={aiLoading || !proposalData.proposal_text.trim()}
                      className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                      title="Yazımı Güzelleştir (AI)"
                    >
                      {aiLoading ? 'AI...' : 'Yazımı Güzelleştir (AI)'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Teklif Tutarı ($) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={proposalData.bid_amount}
                      onChange={(e) => setProposalData({ ...proposalData, bid_amount: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tahmini Süre (Gün) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={proposalData.estimated_days}
                      onChange={(e) => setProposalData({ ...proposalData, estimated_days: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowProposalForm(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Teklif Gönder
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
} 