'use client';

import { motion } from 'framer-motion';

const testimonials = [
  {
    name: 'Ahmet Yılmaz',
    role: 'Yazılım Geliştirici',
    content: 'FreelancerAI sayesinde harika projeler buldum. AI eşleştirme sistemi gerçekten mükemmel çalışıyor.',
    rating: 5
  },
  {
    name: 'Zeynep Kaya',
    role: 'UI/UX Tasarımcı',
    content: 'Platformdaki güvenli ödeme sistemi ve müşteri desteği gerçekten harika.',
    rating: 5
  },
  {
    name: 'Mehmet Demir',
    role: 'İş Geliştirme Müdürü',
    content: 'Yapay zeka destekli eşleştirme sistemi sayesinde projemiz için mükemmel freelancer\'ı bulduk.',
    rating: 5
  },
  {
    name: 'Elif Özkan',
    role: 'Dijital Pazarlama Uzmanı',
    content: 'FreelancerAI\'ın analitik araçları sayesinde proje performansını gerçek zamanlı takip edebiliyorum.',
    rating: 5
  },
  {
    name: 'Can Arslan',
    role: 'Full Stack Developer',
    content: 'Platformdaki portföy sistemi ve değerlendirme mekanizması sayesinde güvenilir müşterilerle çalışabiliyorum.',
    rating: 5
  },
  {
    name: 'Selin Yıldız',
    role: 'Proje Yöneticisi',
    content: 'AI destekli proje tanımlama formu sayesinde gereksinimlerimizi çok net bir şekilde belirtebiliyoruz.',
    rating: 5
  }
];

export default function Testimonials() {
  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
            Müşterilerimiz <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Ne Diyor?</span>
          </h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Binlerce memnun müşteri ve freelancer'ın deneyimleri.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="p-8 bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl shadow-lg hover:shadow-xl border border-slate-200 transition-all duration-300"
            >
              <div className="flex items-center mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <svg key={i} className="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>

              <p className="text-slate-700 mb-6 leading-relaxed">
                "{testimonial.content}"
              </p>

              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mr-4">
                  <span className="text-white font-semibold text-lg">
                    {testimonial.name.charAt(0)}
                  </span>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900">
                    {testimonial.name}
                  </h4>
                  <p className="text-sm text-slate-600">
                    {testimonial.role}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-8 md:p-12 text-white">
            <h3 className="text-3xl md:text-4xl font-bold mb-4">
              Müşteri Memnuniyeti
            </h3>
            <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
              Binlerce başarılı proje ve memnun müşteri ile güvenilir platform
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-4xl font-bold mb-2">4.9/5</div>
                <div className="text-blue-100">Ortalama Puan</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold mb-2">98%</div>
                <div className="text-blue-100">Memnuniyet Oranı</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold mb-2">50K+</div>
                <div className="text-blue-100">Mutlu Müşteri</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
} 