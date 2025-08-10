'use client';

import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-xl shadow-sm border p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Gizlilik Politikası</h1>
          
          <div className="prose prose-lg max-w-none">
            <p className="text-gray-600 mb-6">
              Son güncelleme: {new Date().toLocaleDateString('tr-TR')}
            </p>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Giriş</h2>
              <p className="text-gray-700 mb-4">
                AI Freelancer Platform olarak, kullanıcılarımızın gizliliğini korumayı taahhüt ediyoruz. 
                Bu gizlilik politikası, platformumuzda toplanan bilgilerin nasıl kullanıldığını ve korunduğunu açıklar.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Toplanan Bilgiler</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Kişisel Bilgiler</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1">
                    <li>Ad ve soyad</li>
                    <li>E-posta adresi</li>
                    <li>Telefon numarası</li>
                    <li>Adres bilgileri</li>
                    <li>Profil fotoğrafı</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Teknik Bilgiler</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1">
                    <li>IP adresi</li>
                    <li>Tarayıcı bilgileri</li>
                    <li>Cihaz bilgileri</li>
                    <li>Kullanım istatistikleri</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. Bilgilerin Kullanımı</h2>
              <p className="text-gray-700 mb-4">
                Topladığımız bilgileri aşağıdaki amaçlarla kullanırız:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Hesabınızı oluşturmak ve yönetmek</li>
                <li>Platform hizmetlerini sağlamak</li>
                <li>Müşteri desteği sunmak</li>
                <li>Platform güvenliğini sağlamak</li>
                <li>Yasal yükümlülükleri yerine getirmek</li>
                <li>Platform iyileştirmeleri yapmak</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Bilgi Paylaşımı</h2>
              <p className="text-gray-700 mb-4">
                Kişisel bilgilerinizi üçüncü taraflarla paylaşmayız, ancak aşağıdaki durumlar hariç:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Yasal zorunluluk durumunda</li>
                <li>Platform güvenliği için gerekli olduğunda</li>
                <li>Hizmet sağlayıcılarımızla (ödeme, hosting vb.)</li>
                <li>Açık rızanız olduğunda</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Veri Güvenliği</h2>
              <p className="text-gray-700 mb-4">
                Verilerinizi korumak için aşağıdaki güvenlik önlemlerini alırız:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>SSL şifreleme</li>
                <li>Güvenli veri depolama</li>
                <li>Düzenli güvenlik denetimleri</li>
                <li>Erişim kontrolü</li>
                <li>Veri yedekleme</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Çerezler</h2>
              <p className="text-gray-700 mb-4">
                Platformumuzda çerezler kullanırız. Çerezler şu amaçlarla kullanılır:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Oturum yönetimi</li>
                <li>Kullanıcı tercihlerini hatırlama</li>
                <li>Platform performansını iyileştirme</li>
                <li>Analitik veriler toplama</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Kullanıcı Hakları</h2>
              <p className="text-gray-700 mb-4">
                KVKK kapsamında aşağıdaki haklara sahipsiniz:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Kişisel verilerinize erişim</li>
                <li>Verilerinizin düzeltilmesi</li>
                <li>Verilerinizin silinmesi</li>
                <li>Veri işlemeye itiraz</li>
                <li>Veri taşınabilirliği</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. İletişim</h2>
              <p className="text-gray-700 mb-4">
                Gizlilik politikamız hakkında sorularınız için:
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-700">
                  <strong>E-posta:</strong> privacy@freelancer.com<br />
                  <strong>Adres:</strong> İstanbul, Türkiye<br />
                  <strong>Telefon:</strong> +90 (212) 555 0123
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Değişiklikler</h2>
              <p className="text-gray-700">
                Bu gizlilik politikası güncellenebilir. Önemli değişiklikler olduğunda 
                kullanıcılarımızı bilgilendiririz.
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