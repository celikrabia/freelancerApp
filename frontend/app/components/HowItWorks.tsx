'use client';

import { motion } from 'framer-motion';

const steps = [
  {
    title: 'Hesap Oluşturun',
    description: 'Hızlı ve güvenli bir şekilde hesabınızı oluşturun.'
  },
  {
    title: 'Proje Tanımlayın',
    description: 'AI destekli form ile projenizi detaylandırın.'
  },
  {
    title: 'AI Eşleştirme',
    description: 'Yapay zeka en uygun freelancer\'ları önerir.'
  },
  {
    title: 'Freelancer Seçin',
    description: 'Önerilen freelancer\'lar arasından seçim yapın.'
  },
  {
    title: 'Proje Tamamlanır',
    description: 'Freelancer projeyi tamamlar ve teslim eder.'
  },
  {
    title: 'Değerlendirme',
    description: 'Proje sonrası birbirinizi değerlendirin.'
  }
];

export default function HowItWorks() {
  return (
    <section className="py-24 bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
            6 Basit Adımda <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Başarıya Ulaşın</span>
          </h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            FreelancerAI platformunda projelerinizi hayata geçirmek çok kolay.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="relative p-8 bg-white rounded-2xl shadow-lg hover:shadow-xl border border-slate-200 transition-all duration-300"
            >
              <div className="absolute -top-4 -left-4 w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                {index + 1}
              </div>

              <h3 className="text-xl font-bold text-slate-900 mb-4">
                {step.title}
              </h3>
              <p className="text-slate-600 leading-relaxed">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-8 md:p-12 text-white">
            <h3 className="text-3xl md:text-4xl font-bold mb-4">
              Hemen Başlayın
            </h3>
            <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
              Binlerce başarılı proje gibi siz de FreelancerAI ile hayallerinizi gerçeğe dönüştürün.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold hover:shadow-lg transition-all duration-200">
                Proje Oluştur
              </button>
              <button className="border-2 border-white text-white px-8 py-4 rounded-xl font-semibold hover:bg-white hover:text-blue-600 transition-all duration-200">
                Freelancer Ol
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
} 