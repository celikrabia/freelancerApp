'use client';

import Link from 'next/link';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-xl shadow-sm border p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Kullanım Şartları</h1>
          
          <div className="prose prose-lg max-w-none">
            <p className="text-gray-600 mb-6">
              Son güncelleme: {new Date().toLocaleDateString('tr-TR')}
            </p>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Genel Hükümler</h2>
              <p className="text-gray-700 mb-4">
                AI Freelancer Platform'u kullanarak aşağıdaki şartları kabul etmiş sayılırsınız. 
                Bu platform, freelancerlar ile müşterileri buluşturan bir aracı hizmet sağlar.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Hizmet Tanımı</h2>
              <p className="text-gray-700 mb-4">
                Platformumuz aşağıdaki hizmetleri sunar:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Freelancer ve müşteri eşleştirme</li>
                <li>Proje yönetimi araçları</li>
                <li>Güvenli ödeme sistemi</li>
                <li>İletişim araçları</li>
                <li>Değerlendirme sistemi</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. Kullanıcı Sorumlulukları</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Genel Sorumluluklar</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1">
                    <li>Doğru ve güncel bilgi sağlamak</li>
                    <li>Platform kurallarına uymak</li>
                    <li>Diğer kullanıcılara saygılı davranmak</li>
                    <li>Yasal düzenlemelere uymak</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Freelancer Sorumlulukları</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1">
                    <li>Kaliteli hizmet sunmak</li>
                    <li>Zamanında teslim yapmak</li>
                    <li>Müşteri ile açık iletişim kurmak</li>
                    <li>Proje detaylarını netleştirmek</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Müşteri Sorumlulukları</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1">
                    <li>Proje gereksinimlerini net belirtmek</li>
                    <li>Zamanında ödeme yapmak</li>
                    <li>Freelancer ile işbirliği yapmak</li>
                    <li>Adil değerlendirme yapmak</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Ödeme ve Komisyon</h2>
              <div className="space-y-4">
                <p className="text-gray-700">
                  Platform komisyonu: Her başarılı proje için %10 komisyon alınır.
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>Ödemeler güvenli ödeme sistemi üzerinden yapılır</li>
                  <li>Proje tamamlandıktan sonra ödeme serbest bırakılır</li>
                  <li>Anlaşmazlık durumunda platform aracılık eder</li>
                  <li>Komisyon oranları önceden bildirilir</li>
                </ul>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Fikri Mülkiyet</h2>
              <p className="text-gray-700 mb-4">
                Platform üzerinde oluşturulan içerikler ve projeler:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Freelancer'ın fikri mülkiyetindedir</li>
                <li>Müşteri ile anlaşma şartlarına göre devredilir</li>
                <li>Platform sadece aracılık hizmeti verir</li>
                <li>Telif hakkı ihlalleri kullanıcı sorumluluğundadır</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Gizlilik ve Güvenlik</h2>
              <p className="text-gray-700 mb-4">
                Kullanıcı bilgileri gizlilik politikamız kapsamında korunur:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Kişisel bilgiler şifrelenerek saklanır</li>
                <li>Üçüncü taraflarla paylaşılmaz</li>
                <li>Güvenlik önlemleri sürekli güncellenir</li>
                <li>Veri ihlali durumunda kullanıcılar bilgilendirilir</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Hesap Askıya Alma</h2>
              <p className="text-gray-700 mb-4">
                Aşağıdaki durumlarda hesabınız askıya alınabilir:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Şartları ihlal etmek</li>
                <li>Yanıltıcı bilgi vermek</li>
                <li>Diğer kullanıcılara zarar vermek</li>
                <li>Yasal düzenlemeleri ihlal etmek</li>
                <li>Platform güvenliğini tehdit etmek</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Sorumluluk Sınırları</h2>
              <p className="text-gray-700 mb-4">
                Platform aşağıdaki durumlarda sorumlu değildir:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Kullanıcılar arası anlaşmazlıklar</li>
                <li>Proje kalitesi ve teslim süreleri</li>
                <li>Üçüncü taraf hizmetler</li>
                <li>İnternet bağlantı sorunları</li>
                <li>Doğal afetler ve teknik arızalar</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Değişiklikler</h2>
              <p className="text-gray-700 mb-4">
                Bu kullanım şartları güncellenebilir. Önemli değişiklikler olduğunda 
                kullanıcılarımız e-posta ile bilgilendirilir.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">10. İletişim</h2>
              <p className="text-gray-700 mb-4">
                Kullanım şartları hakkında sorularınız için:
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-700">
                  <strong>E-posta:</strong> legal@freelancer.com<br />
                  <strong>Adres:</strong> İstanbul, Türkiye<br />
                  <strong>Telefon:</strong> +90 (212) 555 0123
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">11. Yürürlük</h2>
              <p className="text-gray-700">
                Bu kullanım şartları yayınlandığı tarihten itibaren yürürlüğe girer. 
                Platform kullanımı bu şartların kabulü anlamına gelir.
              </p>
            </section>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200">
            <Link
              href="/"
              className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
            >
              Ana Sayfaya Dön
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
} 