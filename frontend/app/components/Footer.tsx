'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white py-12">
      <div className="container mx-auto px-4">
        <div className="text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">F</span>
            </div>
            <span className="text-xl font-bold">FreelancerAI</span>
          </div>
          <p className="text-slate-400 mb-4">
            Yapay zeka destekli profesyonel freelancer platformu
          </p>
          <div className="flex justify-center space-x-6 text-sm text-slate-400">
            <Link href="/terms" className="hover:text-white transition-colors">
              Kullanım Şartları
            </Link>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Gizlilik
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              İletişim
            </Link>
          </div>
          <div className="mt-4 text-xs text-slate-500">
            © 2024 FreelancerAI. Tüm hakları saklıdır.
          </div>
        </div>
      </div>
    </footer>
  );
} 