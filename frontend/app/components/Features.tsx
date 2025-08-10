'use client';

import { motion } from 'framer-motion';

const features = [
  {
    title: 'AI Destekli Eşleştirme',
    description: 'Yapay zeka algoritması ile projelerinizi en uygun freelancer\'larla eşleştiriyoruz.'
  },
  {
    title: 'Uzman Freelancer Ağı',
    description: '50,000+ doğrulanmış uzman freelancer arasından seçim yapın.'
  },
  {
    title: 'Güvenli Ödeme Sistemi',
    description: 'Escrow sistemi ile ödemeleriniz güvende. Proje tamamlanana kadar ödeme korunur.'
  },
  {
    title: 'Hızlı Proje Tamamlama',
    description: 'Ortalama 3-7 gün içinde projeleriniz tamamlanır ve teslim edilir.'
  },
  {
    title: 'Detaylı Analitik',
    description: 'Proje ilerlemesini ve performansı gerçek zamanlı olarak takip edin.'
  },
  {
    title: 'Global Erişim',
    description: '150+ ülkeden freelancer\'lar ile dünya çapında işbirliği yapın.'
  }
];

const stats = [
  { label: 'Başarı Oranı', value: '98%' },
  { label: 'Ortalama Süre', value: '5 Gün' },
  { label: 'Müşteri Memnuniyeti', value: '4.9/5' },
  { label: 'Tasarruf', value: '40%' },
];

export default function Features() {
  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
            Neden <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">FreelancerAI</span>?
          </h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Yapay zeka teknolojisi ile güçlendirilmiş platformumuz, projelerinizi 
            mükemmel freelancer'larla buluşturur ve başarılı işbirlikleri kurar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="p-8 bg-white rounded-2xl shadow-lg hover:shadow-xl border border-slate-200 transition-all duration-300"
            >
              <h3 className="text-xl font-bold text-slate-900 mb-4">
                {feature.title}
              </h3>
              <p className="text-slate-600 leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-8 md:p-12 text-white">
          <div className="text-center mb-12">
            <h3 className="text-3xl md:text-4xl font-bold mb-4">
              Platform İstatistikleri
            </h3>
            <p className="text-blue-100 text-lg max-w-2xl mx-auto">
              Binlerce başarılı proje ve memnun müşteri ile güvenilir platform
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="text-3xl font-bold mb-2">
                  {stat.value}
                </div>
                <div className="text-blue-100 font-medium">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
} 