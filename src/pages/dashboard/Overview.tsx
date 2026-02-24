import DashboardLayout from '@/components/DashboardLayout';
import StatCard from '@/components/StatCard';
import { useAuth } from '@/contexts/AuthContext';
import { Users, CreditCard, Receipt, TrendingUp, Building2, Brain, MessageSquare } from 'lucide-react';

const gymAdminStats = [
  { title: 'Total Members', value: 248, icon: <Users className="w-5 h-5" />, change: '+12 this month', positive: true },
  { title: 'Active Memberships', value: 195, icon: <CreditCard className="w-5 h-5" />, change: '78% active', positive: true },
  { title: 'Revenue (Month)', value: '₹2,45,000', icon: <Receipt className="w-5 h-5" />, change: '+18% vs last month', positive: true },
  { title: 'AI Plans Generated', value: 67, icon: <Brain className="w-5 h-5" />, change: '+8 this week', positive: true },
  { title: 'Pending Inquiries', value: 12, icon: <MessageSquare className="w-5 h-5" />, change: '3 follow-ups today', positive: false },
  { title: 'Expiring Soon', value: 23, icon: <TrendingUp className="w-5 h-5" />, change: 'Next 7 days', positive: false },
];

const masterAdminStats = [
  { title: 'Total Gyms', value: 42, icon: <Building2 className="w-5 h-5" />, change: '+5 this month', positive: true },
  { title: 'Total Members', value: '3,250', icon: <Users className="w-5 h-5" />, change: '+180 this month', positive: true },
  { title: 'Platform Revenue', value: '₹12,50,000', icon: <Receipt className="w-5 h-5" />, change: '+22% growth', positive: true },
  { title: 'Active Subscriptions', value: 38, icon: <CreditCard className="w-5 h-5" />, change: '90% retention', positive: true },
];

export default function DashboardOverview() {
  const { user } = useAuth();
  const stats = user?.role === 'master_admin' ? masterAdminStats : gymAdminStats;

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground">
          Welcome back, {user?.name || 'User'} 👋
        </h2>
        <p className="text-muted-foreground">Here's what's happening with your {user?.role === 'master_admin' ? 'platform' : 'gym'} today.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <div key={stat.title} style={{ animationDelay: `${i * 0.1}s` }}>
            <StatCard {...stat} />
          </div>
        ))}
      </div>

      {/* Recent Activity Placeholder */}
      <div className="mt-8 bg-card border border-border rounded-xl p-6 shadow-card">
        <h3 className="font-display text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {[
            { text: 'New member John Doe registered', time: '2 hours ago' },
            { text: 'AI plan generated for Sarah Smith', time: '4 hours ago' },
            { text: 'Payment received — ₹3,500 from Raj Kumar', time: '6 hours ago' },
            { text: 'Inquiry from website — fitness consultation', time: '1 day ago' },
          ].map((activity, i) => (
            <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <p className="text-sm text-foreground">{activity.text}</p>
              <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
