'use client'

import React from 'react'
import { Clock, User, Briefcase, DollarSign } from 'lucide-react'

const activities = [
  {
    id: 1,
    type: 'user',
    message: 'Yeni kullanıcı kaydoldu',
    user: 'Ahmet Yılmaz',
    time: '2 dakika önce',
    icon: User
  },
  {
    id: 2,
    type: 'project',
    message: 'Yeni proje oluşturuldu',
    user: 'Zeynep Kaya',
    time: '15 dakika önce',
    icon: Briefcase
  },
  {
    id: 3,
    type: 'payment',
    message: 'Ödeme tamamlandı',
    user: 'Mehmet Demir',
    time: '1 saat önce',
    icon: DollarSign
  },
  {
    id: 4,
    type: 'user',
    message: 'Kullanıcı profili güncellendi',
    user: 'Fatma Özkan',
    time: '2 saat önce',
    icon: User
  }
]

export default function RecentActivity() {
  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Son Aktiviteler</h3>
      <div className="space-y-4">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
              <activity.icon className="w-4 h-4 text-primary-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900">{activity.message}</p>
              <p className="text-xs text-gray-500">{activity.user}</p>
            </div>
            <div className="flex items-center text-xs text-gray-400">
              <Clock className="w-3 h-3 mr-1" />
              {activity.time}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
} 