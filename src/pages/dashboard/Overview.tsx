import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import StatCard from '@/components/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { gymOpsService, gymScheduleService, gymService } from '@/services/endpoints';
import type { Gym } from '@/services/endpoints';
import { computeBillingState, formatDateShort } from '@/lib/billing';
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
  Bell,
} from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Bar, BarChart, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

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
  const navigate = useNavigate();
  const role = user?.role || 'member';
  const [annOpen, setAnnOpen] = useState(false);
  const [annItems, setAnnItems] = useState<Array<{ id: string; title: string; body: string; pinned?: boolean }>>([]);
  const [gymSchedule, setGymSchedule] = useState<{ isClosedToday: boolean; todayLabel?: string | null } | null>(null);
  const [stats, setStats] = useState<{
    total_members: number;
    total_gyms: number;
    verified_gyms?: number;
    pending_gyms?: number;
    total_payments: number;
    active_memberships: number;
    total_trainers?: number;
    pending_approvals?: number;
    revenue_by_day?: Array<{ date: string; total: number }>;
  } | null>(null);
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [myGym, setMyGym] = useState<Gym | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [dashboardRes, listRes, myGymRes] = await Promise.all([
          gymService.getDashboard(),
          role === 'master_admin' ? gymService.list() : Promise.resolve({ data: [] as Gym[] }),
          role === 'gym_admin' ? gymService.me() : Promise.resolve({ data: null as any }),
        ]);
        setStats(dashboardRes.data);
        if (role === 'master_admin') setGyms(listRes.data ?? []);
        if (role === 'gym_admin') setMyGym(myGymRes.data ?? null);
      } catch {
        setError('Could not load dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [role]);

  useEffect(() => {
    if (role !== 'trainer' && role !== 'member') return;
    // announcements popup (unseen only)
    gymOpsService.announcements
      .mine({ limit: 10 })
      .then((res) => {
        const items = (res.data?.items || []).filter((a: any) => !a.seen);
        if (items.length > 0) {
          setAnnItems(items);
          setAnnOpen(true);
        }
      })
      .catch(() => {});

    // schedule card
    gymScheduleService
      .get()
      .then((res) => {
        const s = res.data?.schedule;
        if (!s?.weekly) return;
        const now = new Date();
        const dayKey = ['sun','mon','tue','wed','thu','fri','sat'][now.getDay()] as any;
        const today = s.weekly?.[dayKey];
        const todayIso = new Date(`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}T00:00:00.000Z`).toISOString().slice(0,10);
        const closure = (s.closures || []).find((c: any) => String(c.date || '').slice(0,10) === todayIso);
        const isClosedToday = Boolean(closure) || Boolean(today?.closed);
        setGymSchedule({ isClosedToday, todayLabel: closure?.label || null });
      })
      .catch(() => {});
  }, [role]);

  const markAnnouncementsSeen = async () => {
    const ids = annItems.map((a) => a.id);
    for (const id of ids) {
      try { await gymOpsService.announcements.seen(id); } catch {}
    }
    setAnnOpen(false);
    setAnnItems([]);
  };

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
            title: 'Pending approvals',
            value: stats?.pending_gyms ?? '—',
            icon: <Activity className="w-5 h-5" />,
            change: 'Open requests',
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
      : role === 'gym_admin'
        ? [
            {
              title: 'Total Members',
              value: stats?.total_members ?? '—',
              icon: <Users className="w-5 h-5" />,
              change: 'Your gym',
              positive: true,
            },
            {
              title: 'Trainers',
              value: stats?.total_trainers ?? '—',
              icon: <TrendingUp className="w-5 h-5" />,
              change: 'Active',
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
            {
              title: 'Pending approvals',
              value: stats?.pending_approvals ?? '—',
              icon: <Activity className="w-5 h-5" />,
              change: 'Trainer/Member',
              positive: true,
              onClick: () => navigate('/dashboard/approvals'),
            },
          ]
        : role === 'trainer'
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

  const gymRevenueSeries =
    role === 'gym_admin' && stats?.revenue_by_day && stats.revenue_by_day.length > 0
      ? stats.revenue_by_day.map((r) => ({
          day: r.date.slice(5),
          revenue: r.total,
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

  const verificationDistribution =
    role === 'master_admin'
      ? [
          { name: 'Verified', value: gyms.filter((g) => g.is_verified !== false).length },
          { name: 'Pending', value: gyms.filter((g) => g.is_verified === false).length },
        ]
      : [];

  const subscriptionDistribution =
    role === 'master_admin'
      ? (() => {
          const now = new Date();
          const in30 = new Date();
          in30.setDate(in30.getDate() + 30);
          let active = 0;
          let expiring = 0;
          let overdue = 0;
          let suspended = 0;
          for (const g of gyms) {
            if (g.status === 'suspended') {
              suspended += 1;
              continue;
            }
            if (!g.subscription_expiry) {
              active += 1;
              continue;
            }
            const d = new Date(g.subscription_expiry);
            if (Number.isNaN(d.getTime())) {
              active += 1;
            } else if (d < now) {
              overdue += 1;
            } else if (d <= in30) {
              expiring += 1;
            } else {
              active += 1;
            }
          }
          return [
            { name: 'Active', value: active },
            { name: 'Expiring (30d)', value: expiring },
            { name: 'Overdue', value: overdue },
            { name: 'Suspended', value: suspended },
          ];
        })()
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
            {role === 'gym_admin' && (() => {
              const b = computeBillingState(myGym);
              if (b.state === 'active') return null;
              return (
                <div className="rounded-xl border border-border bg-card shadow-card p-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant={b.state === 'expired' ? 'destructive' : 'secondary'}>
                        {b.state === 'trial' ? 'Trial' : b.state === 'grace' ? 'Grace period' : 'Subscription required'}
                      </Badge>
                      <Badge variant="outline">
                        {b.state === 'trial'
                          ? `Ends ${formatDateShort(b.trialExpiresAt)}`
                          : b.state === 'grace'
                            ? `Ends ${formatDateShort(b.graceExpiresAt)}`
                            : 'Renew to continue'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      {b.state === 'trial'
                        ? 'Your gym is on a free trial. Choose a plan anytime to avoid interruption.'
                        : b.state === 'grace'
                          ? 'Your trial ended. Subscribe now to keep members and payments running without interruption.'
                          : 'Your subscription is expired. Subscribe to continue using GymPoint gym features.'}
                    </p>
                  </div>
                  <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => navigate('/dashboard/billing')}>
                    Open billing
                  </Button>
                </div>
              );
            })()}

            {(role === 'trainer' || role === 'member') && gymSchedule && (
              <div className="rounded-xl border border-border bg-card shadow-card p-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={gymSchedule.isClosedToday ? 'secondary' : 'default'}
                      className={gymSchedule.isClosedToday ? '' : 'gradient-primary border-0 text-primary-foreground'}
                    >
                      {gymSchedule.isClosedToday ? 'Gym closed today' : 'Gym open today'}
                    </Badge>
                    {gymSchedule.todayLabel ? <Badge variant="outline">{gymSchedule.todayLabel}</Badge> : null}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    This schedule is set by your gym admin and may include holiday/maintenance closures.
                  </p>
                </div>
                <Button variant="outline" onClick={() => navigate('/dashboard/support')}>
                  Need help?
                </Button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {cards.map((stat, i) => (
                <button
                  key={stat.title}
                  type="button"
                  style={{ animationDelay: `${i * 0.05}s` }}
                  className="text-left"
                  onClick={() => {
                    if (role === 'master_admin' && stat.title === 'Pending approvals') {
                      navigate('/dashboard/verification-requests');
                    }
                  }}
                >
                  <StatCard {...stat} />
                </button>
              ))}
            </div>

            {role === 'master_admin' && (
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
                <Card className="border-border shadow-card">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <TrendingUp className="w-5 h-5 text-primary" /> Platform breakdown
                    </CardTitle>
                    <CardDescription>Plans, verification, and subscription health</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {planDistribution.length > 0 && (
                      <div>
                        <div className="text-sm font-semibold text-foreground mb-2">Plans</div>
                        <ChartContainer
                          config={{
                            basic: { label: 'Basic', color: 'hsl(var(--primary))' },
                            pro: { label: 'Pro', color: 'hsl(var(--secondary))' },
                            enterprise: { label: 'Enterprise', color: 'hsl(var(--muted-foreground))' },
                          }}
                          className="h-[220px] w-full"
                        >
                          <PieChart>
                            <ChartTooltip content={<ChartTooltipContent />} />
                            <Pie
                              data={[
                                { name: 'Basic', value: planDistribution.find((p) => p.plan === 'Basic')?.count ?? 0, fill: 'var(--color-basic)' },
                                { name: 'Pro', value: planDistribution.find((p) => p.plan === 'Pro')?.count ?? 0, fill: 'var(--color-pro)' },
                                { name: 'Enterprise', value: planDistribution.find((p) => p.plan === 'Enterprise')?.count ?? 0, fill: 'var(--color-enterprise)' },
                              ]}
                              dataKey="value"
                              nameKey="name"
                              innerRadius={55}
                              outerRadius={85}
                              paddingAngle={3}
                            >
                              <Cell fill="var(--color-basic)" />
                              <Cell fill="var(--color-pro)" />
                              <Cell fill="var(--color-enterprise)" />
                            </Pie>
                          </PieChart>
                        </ChartContainer>
                      </div>
                    )}

                    {verificationDistribution.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <div className="text-sm font-semibold text-foreground mb-2">Verification</div>
                          <ChartContainer
                            config={{
                              verified: { label: 'Verified', color: 'hsl(var(--primary))' },
                              pending: { label: 'Pending', color: 'hsl(var(--destructive))' },
                            }}
                            className="h-[180px] w-full"
                          >
                            <PieChart>
                              <ChartTooltip content={<ChartTooltipContent />} />
                              <Pie
                                data={[
                                  { name: 'Verified', value: verificationDistribution[0]?.value ?? 0, fill: 'var(--color-verified)' },
                                  { name: 'Pending', value: verificationDistribution[1]?.value ?? 0, fill: 'var(--color-pending)' },
                                ]}
                                dataKey="value"
                                nameKey="name"
                                innerRadius={45}
                                outerRadius={70}
                                paddingAngle={3}
                              >
                                <Cell fill="var(--color-verified)" />
                                <Cell fill="var(--color-pending)" />
                              </Pie>
                            </PieChart>
                          </ChartContainer>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-foreground mb-2">Subscriptions</div>
                          <div className="space-y-3">
                            {subscriptionDistribution.map((row) => (
                              <div key={row.name} className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">{row.name}</span>
                                <span className="font-semibold text-foreground">{row.value}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {role === 'gym_admin' && stats && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="border-border shadow-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <BarChart3 className="w-5 h-5 text-primary" /> Revenue trend (14 days)
                    </CardTitle>
                    <CardDescription>Daily revenue based on payments linked to your members</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {gymRevenueSeries.length === 0 ? (
                      <div className="text-sm text-muted-foreground py-6">No revenue data yet.</div>
                    ) : (
                      <ChartContainer
                        config={{
                          revenue: { label: 'Revenue', color: 'hsl(var(--primary))' },
                        }}
                        className="h-[260px]"
                      >
                        <BarChart data={gymRevenueSeries} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                          <CartesianGrid vertical={false} strokeDasharray="3 3" />
                          <XAxis dataKey="day" tickLine={false} axisLine={false} />
                          <YAxis tickLine={false} axisLine={false} width={40} />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ChartContainer>
                    )}
                  </CardContent>
                </Card>

                <Card className="border-border shadow-card">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Activity className="w-5 h-5 text-primary" /> Quick stats
                    </CardTitle>
                    <CardDescription>Your gym at a glance</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-2 gap-4">
                      <div className="rounded-lg bg-muted/50 p-4 text-center">
                        <p className="text-2xl font-bold text-foreground">{stats.total_members}</p>
                        <p className="text-xs text-muted-foreground mt-1">Members</p>
                      </div>
                      <div className="rounded-lg bg-muted/50 p-4 text-center">
                        <p className="text-2xl font-bold text-foreground">{stats.total_trainers ?? 0}</p>
                        <p className="text-xs text-muted-foreground mt-1">Trainers</p>
                      </div>
                      <div className="rounded-lg bg-muted/50 p-4 text-center">
                        <p className="text-2xl font-bold text-foreground">{stats.active_memberships}</p>
                        <p className="text-xs text-muted-foreground mt-1">Active memberships</p>
                      </div>
                      <div className="rounded-lg bg-muted/50 p-4 text-center">
                        <p className="text-2xl font-bold text-foreground">{stats.pending_approvals ?? 0}</p>
                        <p className="text-xs text-muted-foreground mt-1">Pending approvals</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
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

        <Dialog open={annOpen} onOpenChange={setAnnOpen}>
          <DialogContent className="sm:max-w-xl max-h-[85vh] p-0 overflow-hidden flex flex-col">
            <DialogHeader className="px-6 pt-6 pb-4 border-b border-border shrink-0">
              <DialogTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-primary" /> Announcements
              </DialogTitle>
            </DialogHeader>
            <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-4">
              {annItems.map((a: any) => (
                <div key={a.id} className="rounded-xl border border-border bg-muted/10 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-semibold text-foreground truncate">{a.title}</div>
                    {a.pinned ? <Badge variant="outline">Pinned</Badge> : null}
                  </div>
                  <div className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap">{a.body}</div>
                </div>
              ))}
            </div>
            <DialogFooter>
              <div className="px-6 py-4 border-t border-border bg-muted/20 w-full flex items-center justify-end gap-2">
                <Button variant="outline" onClick={() => setAnnOpen(false)}>Later</Button>
                <Button className="gradient-primary border-0 text-primary-foreground" onClick={markAnnouncementsSeen}>
                  Mark as read
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
