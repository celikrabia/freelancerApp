'use client';

import { useState, useEffect } from 'react';
import { Save, Eye, EyeOff, Upload, Trash2, Plus, Move } from 'lucide-react';

interface HomepageSection {
  id: string;
  type: 'hero' | 'features' | 'stats' | 'testimonials' | 'cta';
  title: string;
  content: string;
  visible: boolean;
  order: number;
}

export default function HomepageEditor() {
  const [sections, setSections] = useState<HomepageSection[]>([
    {
      id: '1',
      type: 'hero',
      title: 'Ana Başlık',
      content: 'AI Freelancer Platform ile projelerinizi hayata geçirin',
      visible: true,
      order: 1
    },
    {
      id: '2',
      type: 'features',
      title: 'Özellikler',
      content: 'Modern teknolojiler ve uzman freelancerlar',
      visible: true,
      order: 2
    },
    {
      id: '3',
      type: 'stats',
      title: 'İstatistikler',
      content: '1000+ aktif freelancer, 500+ tamamlanan proje',
      visible: true,
      order: 3
    },
    {
      id: '4',
      type: 'testimonials',
      title: 'Müşteri Yorumları',
      content: 'Müşterilerimizin deneyimleri',
      visible: true,
      order: 4
    },
    {
      id: '5',
      type: 'cta',
      title: 'Çağrı Eylemi',
      content: 'Hemen başlayın ve projelerinizi hayata geçirin',
      visible: true,
      order: 5
    }
  ]);

  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      // Burada backend API'ye gönderilecek
      await new Promise(resolve => setTimeout(resolve, 1000));
      alert('Ana sayfa başarıyla güncellendi!');
    } catch (error) {
      alert('Güncelleme sırasında hata oluştu!');
    } finally {
      setSaving(false);
    }
  };

  const toggleSectionVisibility = (id: string) => {
    setSections(prev => prev.map(section => 
      section.id === id ? { ...section, visible: !section.visible } : section
    ));
  };

  const updateSection = (id: string, field: keyof HomepageSection, value: any) => {
    setSections(prev => prev.map(section => 
      section.id === id ? { ...section, [field]: value } : section
    ));
  };

  const addSection = () => {
    const newSection: HomepageSection = {
      id: Date.now().toString(),
      type: 'hero',
      title: 'Yeni Bölüm',
      content: 'Bölüm içeriği buraya gelecek',
      visible: true,
      order: sections.length + 1
    };
    setSections(prev => [...prev, newSection]);
  };

  const deleteSection = (id: string) => {
    if (confirm('Bu bölümü silmek istediğinizden emin misiniz?')) {
      setSections(prev => prev.filter(section => section.id !== id));
    }
  };

  const moveSection = (id: string, direction: 'up' | 'down') => {
    setSections(prev => {
      const index = prev.findIndex(section => section.id === id);
      if (direction === 'up' && index > 0) {
        const newSections = [...prev];
        [newSections[index], newSections[index - 1]] = [newSections[index - 1], newSections[index]];
        return newSections.map((section, i) => ({ ...section, order: i + 1 }));
      } else if (direction === 'down' && index < prev.length - 1) {
        const newSections = [...prev];
        [newSections[index], newSections[index + 1]] = [newSections[index + 1], newSections[index]];
        return newSections.map((section, i) => ({ ...section, order: i + 1 }));
      }
      return prev;
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Ana Sayfa Düzenleyici</h1>
          <p className="text-gray-600">Ana sayfanızın içeriklerini düzenleyin ve yönetin</p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {previewMode ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
            {previewMode ? 'Düzenleme Modu' : 'Önizleme'}
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Kaydediliyor...' : 'Kaydet'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Editor Panel */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Bölümler</h2>
              <button
                onClick={addSection}
                className="flex items-center px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Plus className="w-4 h-4 mr-1" />
                Bölüm Ekle
              </button>
            </div>

            <div className="space-y-4">
              {sections.map((section) => (
                <div
                  key={section.id}
                  className={`border rounded-lg p-4 transition-all duration-200 ${
                    activeSection === section.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                        {section.type}
                      </span>
                      <span className="text-sm font-medium text-gray-900">
                        {section.title}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => moveSection(section.id, 'up')}
                        className="p-1 text-gray-400 hover:text-gray-600"
                        title="Yukarı taşı"
                      >
                        <Move className="w-4 h-4 rotate-90" />
                      </button>
                      <button
                        onClick={() => moveSection(section.id, 'down')}
                        className="p-1 text-gray-400 hover:text-gray-600"
                        title="Aşağı taşı"
                      >
                        <Move className="w-4 h-4 -rotate-90" />
                      </button>
                      <button
                        onClick={() => toggleSectionVisibility(section.id)}
                        className={`p-1 rounded ${
                          section.visible ? 'text-green-600' : 'text-gray-400'
                        }`}
                        title={section.visible ? 'Gizle' : 'Göster'}
                      >
                        {section.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => deleteSection(section.id)}
                        className="p-1 text-red-400 hover:text-red-600"
                        title="Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <input
                      type="text"
                      value={section.title}
                      onChange={(e) => updateSection(section.id, 'title', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Bölüm başlığı"
                    />
                    <textarea
                      value={section.content}
                      onChange={(e) => updateSection(section.id, 'content', e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Bölüm içeriği"
                    />
                    <select
                      value={section.type}
                      onChange={(e) => updateSection(section.id, 'type', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="hero">Ana Başlık</option>
                      <option value="features">Özellikler</option>
                      <option value="stats">İstatistikler</option>
                      <option value="testimonials">Müşteri Yorumları</option>
                      <option value="cta">Çağrı Eylemi</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Önizleme</h2>
          <div className="border rounded-lg p-4 bg-gray-50 min-h-[600px]">
            {sections.filter(s => s.visible).map((section) => (
              <div key={section.id} className="mb-6 p-4 bg-white rounded-lg border">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {section.title}
                </h3>
                <p className="text-gray-600">{section.content}</p>
                <div className="mt-2">
                  <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                    {section.type}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Additional Settings */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Genel Ayarlar</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Site Başlığı
            </label>
            <input
              type="text"
              defaultValue="AI Freelancer Platform"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meta Açıklama
            </label>
            <textarea
              rows={3}
              defaultValue="AI destekli freelancer platformu"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Logo
            </label>
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                <Upload className="w-6 h-6 text-gray-400" />
              </div>
              <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                Logo Yükle
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Favicon
            </label>
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gray-200 rounded flex items-center justify-center">
                <Upload className="w-4 h-4 text-gray-400" />
              </div>
              <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                Favicon Yükle
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 