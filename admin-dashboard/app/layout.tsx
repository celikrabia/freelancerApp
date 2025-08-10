'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Inter } from 'next/font/google'
import './globals.css'
import Sidebar from './components/Sidebar'
import Header from './components/Header'

const inter = Inter({ subsets: ['latin'] })

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');
      
      if (token && user) {
        try {
          const userData = JSON.parse(user);
          if (userData.is_admin) {
            setIsAuthenticated(true);
            // Eğer login sayfasındaysa ana sayfaya yönlendir
            if (pathname === '/login') {
              router.push('/');
            }
          } else {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setIsAuthenticated(false);
            if (pathname !== '/login') {
              router.push('/login');
            }
          }
        } catch (error) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setIsAuthenticated(false);
          if (pathname !== '/login') {
            router.push('/login');
          }
        }
      } else {
        setIsAuthenticated(false);
        if (pathname !== '/login') {
          router.push('/login');
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, [pathname, router]);

  // Login sayfasında ise sadece login component'ini göster
  if (pathname === '/login') {
    return (
      <html lang="tr">
        <head>
          <title>Admin Panel - AI Freelancer Platform</title>
          <meta name="description" content="AI Freelancer Platform Admin Panel" />
        </head>
        <body className={inter.className}>
          {children}
        </body>
      </html>
    );
  }

  // Loading durumu
  if (isLoading) {
    return (
      <html lang="tr">
        <head>
          <title>Admin Panel - AI Freelancer Platform</title>
          <meta name="description" content="AI Freelancer Platform Admin Panel" />
        </head>
        <body className={inter.className}>
          <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-lg text-gray-600">Admin Paneli Yükleniyor...</p>
            </div>
          </div>
        </body>
      </html>
    );
  }

  // Authenticated değilse loading göster (router zaten login'e yönlendirecek)
  if (!isAuthenticated) {
    return (
      <html lang="tr">
        <head>
          <title>Admin Panel - AI Freelancer Platform</title>
          <meta name="description" content="AI Freelancer Platform Admin Panel" />
        </head>
        <body className={inter.className}>
          <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-lg text-gray-600">Yönlendiriliyor...</p>
            </div>
          </div>
        </body>
      </html>
    );
  }

  // Authenticated ise admin panel layout'unu göster
  return (
    <html lang="tr">
      <head>
        <title>Admin Panel - AI Freelancer Platform</title>
        <meta name="description" content="AI Freelancer Platform Admin Panel" />
      </head>
      <body className={inter.className}>
        <div className="flex h-screen bg-gray-100">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header />
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-6">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  )
} 