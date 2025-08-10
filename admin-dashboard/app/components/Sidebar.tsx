'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { 
  Home, 
  Users, 
  Briefcase, 
  BarChart3, 
  Settings, 
  LogOut,
  Brain,
  Shield,
  FileText,
  Globe,
  Palette,
  MessageSquare,
  CreditCard,
  Database
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home, description: 'Genel bakış' },
  { name: 'Kullanıcılar', href: '/users', icon: Users, description: 'Kullanıcı yönetimi' },
  { name: 'Projeler', href: '/projects', icon: Briefcase, description: 'Proje yönetimi' },
  { name: 'Freelancerlar', href: '/freelancers', icon: Users, description: 'Freelancer listesi' },
  { name: 'İçerik Yönetimi', href: '/content', icon: FileText, description: 'Site içerikleri' },
  { name: 'Ana Sayfa Düzenle', href: '/homepage-editor', icon: Globe, description: 'Ana sayfa ayarları' },
  { name: 'Tema Ayarları', href: '/theme', icon: Palette, description: 'Görünüm ayarları' },
  { name: 'Mesajlar', href: '/messages', icon: MessageSquare, description: 'Kullanıcı mesajları' },
  { name: 'Ödemeler', href: '/payments', icon: CreditCard, description: 'Ödeme yönetimi' },
  { name: 'AI Analitik', href: '/ai-analytics', icon: Brain, description: 'AI raporları' },
  { name: 'Güvenlik', href: '/security', icon: Shield, description: 'Güvenlik ayarları' },
  { name: 'Veritabanı', href: '/database', icon: Database, description: 'DB yönetimi' },
  { name: 'Raporlar', href: '/reports', icon: BarChart3, description: 'Detaylı raporlar' },
  { name: 'Ayarlar', href: '/settings', icon: Settings, description: 'Sistem ayarları' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/login')
  }

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-gray-900 to-gray-800 text-white w-64">
      {/* Logo */}
      <div className="flex items-center justify-center h-16 px-4 border-b border-gray-700 bg-gray-800">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">A</span>
          </div>
          <div>
            <h1 className="text-lg font-bold">AI Freelancer</h1>
            <p className="text-xs text-gray-400">Admin Panel</p>
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`group flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
              title={item.description}
            >
              <item.icon className={`w-5 h-5 mr-3 transition-colors ${
                isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
              }`} />
              <span className="font-medium">{item.name}</span>
              {isActive && (
                <div className="ml-auto w-2 h-2 bg-white rounded-full"></div>
              )}
            </Link>
          )
        })}
      </nav>
      
      {/* Logout */}
      <div className="p-4 border-t border-gray-700 bg-gray-800">
        <button 
          onClick={handleLogout}
          className="flex items-center w-full px-4 py-3 text-gray-300 hover:bg-red-600 hover:text-white rounded-lg transition-all duration-200 group"
        >
          <LogOut className="w-5 h-5 mr-3 text-gray-400 group-hover:text-white" />
          <span className="font-medium">Çıkış Yap</span>
        </button>
      </div>
    </div>
  )
} 