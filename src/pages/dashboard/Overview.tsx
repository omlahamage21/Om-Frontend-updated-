import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import StatCard from '@/components/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { gymService } from '@/services/endpoints';
import type { Gym } from '@/services/endpoints';
import {
  Users,
  CreditCard,
  Receipt,
  Building2,
  Crown,
  Loader2,
  ArrowRight,
  BarChart3,
  TrendingUp,
  Activity,
} from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Bar, BarChart, XAxis, YAxis, CartesianGrid } from 'recharts';

const recentActivity: Record<string, Array<{ text: string; time: string }>> = {
  master_admin: [
    { text: 'Manage all gyms, users and subscriptions from the sidebar', time: '' },
    { text: 'View reports and analytics for platform-wide metrics', time: '' },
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
  const [stats, setStats] = useState<{
    total_members: number;
    total_gyms: number;
    total_payments: number;
    active_memberships: number;
  } | null>(null);
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [dashboardRes, listRes] = await Promise.all([
          gymService.getDashboard(),
          role === 'master_admin' ? gymService.list() : Promise.resolve({ data: [] as Gym[] }),
        ]);
        setStats(dashboardRes.data);
        if (role === 'master_admin') setGyms(listRes.data ?? []);
      } catch {
        setError('Could not load dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [role]);

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  const cards =
    role === 'master_admin'
      ? [
          {
            title: 'Total Gyms',
            value: stats?.total_gyms ?? '—',
            icon: <Building2 className="w-5 h-5" />,
            change: 'On platform',
            positive: true,
          },
          {
            title: 'Total Members',
            value: stats?.total_members ?? '—',
            icon: <Users className="w-5 h-5" />,
            change: 'Across all gyms',
            positive: true,
          },
          {
            title: 'Platform Revenue',
            value: stats != null ? formatCurrency(stats.total_payments) : '—',
            icon: <Receipt className="w-5 h-5" />,
            change: 'Lifetime',
            positive: true,
          },
          {
            title: 'Active Memberships',
            value: stats?.active_memberships ?? '—',
            icon: <Crown className="w-5 h-5" />,
            change: 'Current',
            positive: true,
          },
        ]
      : role === 'gym_admin' || role === 'trainer'
        ? [
            {
              title: 'Total Members',
              value: stats?.total_members ?? '—',
              icon: <Users className="w-5 h-5" />,
              change: 'Your gym',
              positive: true,
            },
            {
              title: 'Active Memberships',
              value: stats?.active_memberships ?? '—',
              icon: <CreditCard className="w-5 h-5" />,
              change: 'Current',
              positive: true,
            },
            {
              title: 'Revenue',
              value: stats != null ? formatCurrency(stats.total_payments) : '—',
              icon: <Receipt className="w-5 h-5" />,
              change: 'From API',
              positive: true,
            },
          ]
        : [
            {
              title: 'Your gym stats',
              value: '—',
              icon: <Users className="w-5 h-5" />,
              change: 'Use sidebar for workouts & meals',
              positive: true,
            },
          ];

  const activity = recentActivity[role] || recentActivity.member;
  const greeting: Record<string, string> = {
    master_admin: 'platform',
    gym_admin: 'gym',
    trainer: 'clients',
    member: 'fitness journey',
  };

  const chartData =
    role === 'master_admin' && gyms.length > 0
      ? gyms
          .slice(0, 8)
          .map((g) => ({
            name: g.name.length > 12 ? g.name.slice(0, 12) + '…' : g.name,
            members: g.member_count ?? 0,
          }))
      : [];

  const planDistribution =
    role === 'master_admin' && gyms.length > 0
      ? ['basic', 'pro', 'enterprise'].map((plan) => {
          const count = gyms.filter((g) => (g.plan || 'basic') === plan).length;
          const pct = gyms.length ? Math.round((count / gyms.length) * 100) : 0;
          return { plan: plan.charAt(0).toUpperCase() + plan.slice(1), count, pct };
        })
      : [];

  const recentGyms = gyms.slice(0, 5);

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0 space-y-6">
        <div className="mb-2">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground truncate">
            Welcome back, {user?.name || 'User'} 👋
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base mt-1">
            Here&apos;s what&apos;s happening with your {greeting[role]} today.
          </p>
        </div>

        {loading && (
          <div className="flex items-center gap-2 text-muted-foreground py-6">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading dashboard…
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {!loading && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {cards.map((stat, i) => (
                <div key={stat.title} style={{ animationDelay: `${i * 0.05}s` }}>
                  <StatCard {...stat} />
                </div>
              ))}
            </div>

            {role === 'master_admin' && (chartData.length > 0 || planDistribution.length > 0) && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {chartData.length > 0 && (
                  <Card className="border-border shadow-card overflow-hidden">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <BarChart3 className="w-5 h-5 text-primary" /> Members by gym
                      </CardTitle>
                      <CardDescription>Top gyms by member count (real data)</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ChartContainer
                        config={{ members: { label: 'Members', color: 'hsl(var(--primary))' } }}
                        className="h-[260px] w-full"
                      >
                        <BarChart data={chartData} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis dataKey="name" tickLine={false} axisLine={false} />
                          <YAxis tickLine={false} axisLine={false} />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Bar dataKey="members" fill="var(--color-members)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ChartContainer>
                    </CardContent>
                  </Card>
                )}
                {planDistribution.length > 0 && (
                  <Card className="border-border shadow-card">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <TrendingUp className="w-5 h-5 text-primary" /> Plan distribution
                      </CardTitle>
                      <CardDescription>Gyms by subscription plan</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-5">
                        {planDistribution.map(({ plan, count, pct }) => (
                          <div key={plan}>
                            <div className="flex justify-between text-sm mb-1.5">
                              <span className="font-medium text-foreground">{plan}</span>
                              <span className="text-muted-foreground">
                                {count} gyms ({pct}%)
                              </span>
                            </div>
                            <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                              <div
                                className="h-full rounded-full bg-primary transition-all duration-500"
                                style={{ width: `${Math.max(pct, 2)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {(role === 'gym_admin' || role === 'trainer') && stats && (
              <Card className="border-border shadow-card">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Activity className="w-5 h-5 text-primary" /> Quick stats
                  </CardTitle>
                  <CardDescription>Your gym at a glance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div className="rounded-lg bg-muted/50 p-4 text-center">
                      <p className="text-2xl font-bold text-foreground">{stats.total_members}</p>
                      <p className="text-xs text-muted-foreground mt-1">Members</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-4 text-center">
                      <p className="text-2xl font-bold text-foreground">{stats.active_memberships}</p>
                      <p className="text-xs text-muted-foreground mt-1">Active memberships</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-4 text-center col-span-2 sm:col-span-1">
                      <p className="text-2xl font-bold text-foreground">{formatCurrency(stats.total_payments)}</p>
                      <p className="text-xs text-muted-foreground mt-1">Revenue</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-border shadow-card">
                <CardHeader>
                  <CardTitle className="text-lg">Recent Activity</CardTitle>
                  <CardDescription>What you can do next</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {activity.map((a, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-muted/40 border border-border/50"
                      >
                        <p className="text-sm text-foreground">{a.text}</p>
                        {a.time && (
                          <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">{a.time}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {role === 'master_admin' && (
                <Card className="border-border shadow-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <div>
                      <CardTitle className="text-lg">Recent Gyms</CardTitle>
                      <CardDescription>Latest gyms on the platform</CardDescription>
                    </div>
                    <Link
                      to="/dashboard/gyms"
                      className="text-sm font-medium text-primary hover:underline flex items-center gap-1"
                    >
                      View all <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </CardHeader>
                  <CardContent>
                    {recentGyms.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-4">No gyms yet. Add one from Gyms.</p>
                    ) : (
                      <ul className="space-y-2">
                        {recentGyms.map((g) => (
                          <li
                            key={g.id}
                            className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-muted/40 border border-border/50"
                          >
                            <span className="text-sm font-medium text-foreground flex items-center gap-2">
                              <Building2 className="w-4 h-4 text-primary shrink-0" /> {g.name}
                            </span>
                            <span className="text-xs text-muted-foreground">{g.member_count ?? 0} members</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
