'use client'

import React from 'react'
import { Users, Briefcase, DollarSign, TrendingUp } from 'lucide-react'

const stats = [
  {
    name: 'Toplam Kullanıcı',
    value: '12,543',
    change: '+12%',
    changeType: 'positive',
    icon: Users
  },
  {
    name: 'Aktif Projeler',
    value: '2,847',
    change: '+8%',
    changeType: 'positive',
    icon: Briefcase
  },
  {
    name: 'Toplam Gelir',
    value: '₺1.2M',
    change: '+23%',
    changeType: 'positive',
    icon: DollarSign
  },
  {
    name: 'Başarı Oranı',
    value: '94.2%',
    change: '+2.1%',
    changeType: 'positive',
    icon: TrendingUp
  }
]

export default function DashboardStats() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <div key={index} className="bg-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{stat.name}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <stat.icon className="w-6 h-6 text-primary-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <span className={`text-sm font-medium ${
              stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
            }`}>
              {stat.change}
            </span>
            <span className="text-sm text-gray-500 ml-2">geçen aya göre</span>
          </div>
        </div>
      ))}
    </div>
  )
} 