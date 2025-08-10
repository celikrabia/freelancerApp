'use client'

import React from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const data = [
  { name: 'Ocak', revenue: 4000 },
  { name: 'Şubat', revenue: 3000 },
  { name: 'Mart', revenue: 2000 },
  { name: 'Nisan', revenue: 2780 },
  { name: 'Mayıs', revenue: 1890 },
  { name: 'Haziran', revenue: 2390 },
  { name: 'Temmuz', revenue: 3490 }
]

export default function RevenueChart() {
  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Gelir Grafiği</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
} 