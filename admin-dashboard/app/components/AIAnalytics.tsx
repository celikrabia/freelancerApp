'use client'

import React from 'react'
import { Brain, TrendingUp, Users, Zap } from 'lucide-react'

const aiStats = [
  {
    name: 'AI Eşleştirme Başarısı',
    value: '94.2%',
    change: '+2.1%',
    icon: Brain
  },
  {
    name: 'Proje Tamamlama Oranı',
    value: '87.5%',
    change: '+5.3%',
    icon: TrendingUp
  },
  {
    name: 'Kullanıcı Memnuniyeti',
    value: '4.8/5',
    change: '+0.2',
    icon: Users
  },
  {
    name: 'AI Yanıt Süresi',
    value: '1.2s',
    change: '-0.3s',
    icon: Zap
  }
]

export default function AIAnalytics() {
  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Performans Analizi</h3>
      <div className="grid grid-cols-2 gap-4">
        {aiStats.map((stat, index) => (
          <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <stat.icon className="w-6 h-6 text-primary-600" />
            </div>
            <p className="text-sm text-gray-600 mb-1">{stat.name}</p>
            <p className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
            <p className="text-xs text-green-600">{stat.change}</p>
          </div>
        ))}
      </div>
    </div>
  )
} 