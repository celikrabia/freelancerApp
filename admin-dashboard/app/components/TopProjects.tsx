'use client'

import React from 'react'
import { Briefcase, DollarSign, Clock } from 'lucide-react'

const projects = [
  {
    id: 1,
    title: 'E-ticaret Web Sitesi',
    budget: '₺15,000',
    status: 'Devam Ediyor',
    progress: 75,
    client: 'ABC Şirketi'
  },
  {
    id: 2,
    title: 'Mobil Uygulama',
    budget: '₺25,000',
    status: 'Tamamlandı',
    progress: 100,
    client: 'XYZ Teknoloji'
  },
  {
    id: 3,
    title: 'Logo Tasarımı',
    budget: '₺3,000',
    status: 'Beklemede',
    progress: 30,
    client: 'DEF Marka'
  },
  {
    id: 4,
    title: 'SEO Optimizasyonu',
    budget: '₺8,000',
    status: 'Devam Ediyor',
    progress: 60,
    client: 'GHI Dijital'
  }
]

export default function TopProjects() {
  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">En Popüler Projeler</h3>
      <div className="space-y-4">
        {projects.map((project) => (
          <div key={project.id} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900">{project.title}</h4>
              <span className="text-sm font-medium text-primary-600">{project.budget}</span>
            </div>
            <p className="text-sm text-gray-500 mb-3">{project.client}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center text-sm text-gray-500">
                  <Briefcase className="w-4 h-4 mr-1" />
                  {project.status}
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <Clock className="w-4 h-4 mr-1" />
                  {project.progress}%
                </div>
              </div>
              <div className="w-20 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary-600 h-2 rounded-full" 
                  style={{ width: `${project.progress}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
} 