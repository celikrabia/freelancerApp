'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 text-center">
        <div>
          <div className="mx-auto h-24 w-24 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center mb-6">
            <span className="text-white text-4xl font-bold">404</span>
          </div>
          <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">
            Admin Sayfası Bulunamadı
          </h2>
          <p className="text-gray-600 mb-8">
            Aradığınız admin sayfası mevcut değil veya erişim yetkiniz yok.
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => router.back()}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
          >
            Geri Dön
          </button>
          
          <Link
            href="/"
            className="block w-full bg-white text-gray-700 py-3 px-6 rounded-lg font-medium border border-gray-300 hover:bg-gray-50 transition-all duration-200"
          >
            Admin Paneline Git
          </Link>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            Sorun yaşıyorsanız{' '}
            <Link href="/login" className="text-blue-600 hover:text-blue-500 font-medium">
              tekrar giriş yapın
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
} 