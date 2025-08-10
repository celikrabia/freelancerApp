import DashboardStats from '@/components/DashboardStats'
import RecentActivity from '@/components/RecentActivity'
import RevenueChart from '@/components/RevenueChart'
import UserGrowthChart from '@/components/UserGrowthChart'
import TopProjects from '@/components/TopProjects'
import AIAnalytics from '@/components/AIAnalytics'

export default function AdminDashboard() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <DashboardStats />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <RevenueChart />
          <UserGrowthChart />
        </div>
        <TopProjects />
      </div>
      <div className="space-y-6">
        <AIAnalytics />
        <RecentActivity />
      </div>
    </div>
  )
} 