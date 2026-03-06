import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import StatCard from '@/components/StatCard';
import { useAuth } from '@/contexts/AuthContext';
import { gymService, userService } from '@/services/endpoints';
import type { Gym } from '@/services/endpoints';
import {
  Users, CreditCard, Receipt, Building2, Crown, Loader2, ArrowRight,
} from 'lucide-react';

const recentActivity: Record<string, Array<{ text: string; time: string }>> = {
  master_admin: [
    { text: 'Manage all gyms, users and subscriptions from the sidebar', time: '' },
  ],
  gym_admin: [
    { text: 'Members, payments and inquiries use the API', time: 'Just now' },
    { text: 'Add members and track revenue from the dashboard', time: '' },
  ],
  trainer: [
    { text: 'View assigned members and generate AI plans', time: 'Just now' },
  ],
  member: [
    { text: 'Access workouts, meals and health tools', time: 'Just now' },
  ],
};

export default function DashboardOverview() {
  const { user } = useAuth();
  const role = user?.role || 'member';
  const [stats, setStats] = useState<{ total_members: number; total_gyms: number; total_payments: number; active_memberships: number } | null>(null);
  const [recentGyms, setRecentGyms] = useState<Gym[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    gymService
      .getDashboard()
      .then((res) => {
        setStats(res.data);
        setError(null);
      })
      .catch(() => setError('Could not load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (role !== 'master_admin') return;
    gymService.list().then((res) => setRecentGyms(res.data.slice(0, 5))).catch(() => {});
  }, [role]);

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  const cards =
    role === 'master_admin'
      ? [
          { title: 'Total Gyms', value: stats?.total_gyms ?? '—', icon: <Building2 className="w-5 h-5" />, change: 'From API', positive: true },
          { title: 'Total Members', value: stats?.total_members ?? '—', icon: <Users className="w-5 h-5" />, change: 'From API', positive: true },
          { title: 'Platform Revenue', value: stats != null ? formatCurrency(stats.total_payments) : '—', icon: <Receipt className="w-5 h-5" />, change: 'From API', positive: true },
          { title: 'Active Memberships', value: stats?.active_memberships ?? '—', icon: <Crown className="w-5 h-5" />, change: 'From API', positive: true },
        ]
      : role === 'gym_admin' || role === 'trainer'
        ? [
            { title: 'Total Members', value: stats?.total_members ?? '—', icon: <Users className="w-5 h-5" />, change: 'From API', positive: true },
            { title: 'Active Memberships', value: stats?.active_memberships ?? '—', icon: <CreditCard className="w-5 h-5" />, change: 'From API', positive: true },
            { title: 'Revenue', value: stats != null ? formatCurrency(stats.total_payments) : '—', icon: <Receipt className="w-5 h-5" />, change: 'From API', positive: true },
          ]
        : [
            { title: 'Your gym stats', value: '—', icon: <Users className="w-5 h-5" />, change: 'Use sidebar for workouts & meals', positive: true },
          ];

  const activity = recentActivity[role] || recentActivity.member;
  const greeting: Record<string, string> = {
    master_admin: 'platform',
    gym_admin: 'gym',
    trainer: 'clients',
    member: 'fitness journey',
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground">
          Welcome back, {user?.name || 'User'} 👋
        </h2>
        <p className="text-muted-foreground">Here's what's happening with your {greeting[role]} today.</p>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-muted-foreground mb-4">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading dashboard…
        </div>
      )}
      {error && (
        <p className="text-destructive text-sm mb-4">{error}</p>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((stat, i) => (
          <div key={stat.title} style={{ animationDelay: `${i * 0.1}s` }}>
            <StatCard {...stat} />
          </div>
        ))}
      </div>

      <div className="mt-8 grid lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6 shadow-card">
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {activity.map((a, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <p className="text-sm text-foreground">{a.text}</p>
                {a.time && <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">{a.time}</span>}
              </div>
            ))}
          </div>
        </div>
        {role === 'master_admin' && (
          <div className="bg-card border border-border rounded-xl p-6 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-foreground">Recent Gyms</h3>
              <Link
                to="/dashboard/gyms"
                className="text-sm font-medium text-primary hover:underline flex items-center gap-1"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {recentGyms.length === 0 ? (
              <p className="text-sm text-muted-foreground">No gyms yet. Add one from Gyms.</p>
            ) : (
              <ul className="space-y-2">
                {recentGyms.map((g) => (
                  <li key={g.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <span className="text-sm font-medium text-foreground flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-primary" /> {g.name}
                    </span>
                    <span className="text-xs text-muted-foreground">{g.member_count ?? 0} members</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
