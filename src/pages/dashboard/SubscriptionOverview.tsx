import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import StatCard from '@/components/StatCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Building2,
  IndianRupee,
  Layers,
  ArrowRight,
  CreditCard,
  RefreshCw,
  TrendingUp,
  Loader2,
  TicketPercent,
} from 'lucide-react';
import { gymService, pricingService, type Gym, type PricingPlan } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';

function getStatus(gym: Gym): 'Active' | 'Expiring' | 'Overdue' | 'Suspended' {
  if (gym.status === 'suspended') return 'Suspended';
  if (!gym.subscription_expiry) return 'Active';
  const d = new Date(gym.subscription_expiry);
  if (d < new Date()) return 'Overdue';
  const in30 = new Date();
  in30.setDate(in30.getDate() + 30);
  if (d <= in30) return 'Expiring';
  return 'Active';
}

export default function SubscriptionOverview() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [dashboardStats, setDashboardStats] = useState<{ total_payments: number; total_gyms: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const load = () => {
    setLoading(true);
    Promise.all([
      gymService.list().then((r) => r.data).catch(() => [] as Gym[]),
      pricingService.list().then((r) => r.data ?? []).catch(() => [] as PricingPlan[]),
      gymService.getDashboard().then((r) => r.data).catch(() => null),
    ])
      .then(([g, p, d]) => {
        setGyms(g);
        setPlans(p);
        setDashboardStats(d);
      })
      .catch((err) => {
        toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const activeCount = useMemo(() => gyms.filter((g) => g.status === 'active').length, [gyms]);
  const expiringSoon = useMemo(
    () =>
      gyms.filter((g) => {
        if (!g.subscription_expiry) return false;
        const d = new Date(g.subscription_expiry);
        const in30 = new Date();
        in30.setDate(in30.getDate() + 30);
        return d <= in30 && d >= new Date();
      }).length,
    [gyms],
  );

  const totalRevenue = dashboardStats?.total_payments ?? 0;
  const gymCount = gyms.length || (dashboardStats?.total_gyms ?? 0);
  const avgPerGym = gymCount ? Math.round(totalRevenue / gymCount) : 0;

  const expiringRows = useMemo(() => {
    const withExpiry = gyms.filter((g) => g.subscription_expiry);
    const sorted = [...withExpiry].sort(
      (a, b) => new Date(a.subscription_expiry!).getTime() - new Date(b.subscription_expiry!).getTime(),
    );
    return sorted.slice(0, 6).map((gym) => ({ gym, status: getStatus(gym) }));
  }, [gyms]);

  const stats = [
    {
      title: 'Platform revenue',
      value: `₹${totalRevenue.toLocaleString('en-IN')}`,
      icon: <IndianRupee className="w-5 h-5" />,
      change: 'All-time payments',
      positive: true,
    },
    {
      title: 'Active gyms',
      value: activeCount,
      icon: <CreditCard className="w-5 h-5" />,
      change: `${gyms.length} total linked`,
      positive: true,
    },
    {
      title: 'Renewing in 30 days',
      value: expiringSoon,
      icon: <RefreshCw className="w-5 h-5" />,
      change: 'Needs attention',
      positive: expiringSoon === 0,
    },
    {
      title: 'Avg. revenue / gym',
      value: `₹${avgPerGym.toLocaleString('en-IN')}`,
      icon: <TrendingUp className="w-5 h-5" />,
      change: gymCount ? 'Blended average' : '—',
      positive: true,
    },
  ];

  const navCards = [
    {
      title: 'Gym directory',
      description: 'Search, filter, and edit subscription status, plan keys, and renewal dates for every gym.',
      to: '/dashboard/subscriptions/gyms',
      icon: Building2,
      cta: 'Open directory',
    },
    {
      title: 'Plans & catalog',
      description: 'Create and edit public pricing, Razorpay amounts, feature lists, and platform limits per tier.',
      to: '/dashboard/subscriptions/plans',
      icon: Layers,
      cta: 'Manage plans',
    },
    {
      title: 'Revenue & reports',
      description: 'Drill into payments, MRR-style views, and revenue breakdowns for the platform.',
      to: '/dashboard/revenue-reports',
      icon: TrendingUp,
      cta: 'View reports',
    },
    {
      title: 'Coupon codes',
      description: 'Create percent or fixed discounts; gyms apply them at subscription checkout before Razorpay.',
      to: '/dashboard/coupons',
      icon: TicketPercent,
      cta: 'Manage coupons',
    },
  ];

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0 space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Subscriptions</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground mt-1">Platform subscription hub</h1>
            <p className="text-muted-foreground text-sm mt-2 max-w-2xl">
              Monitor renewals, align gym entitlements with your catalog, and keep checkout amounts in sync with Razorpay.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link to="/dashboard/subscriptions/gyms">
                Gym directory <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
            <Button className="gradient-primary border-0 text-primary-foreground" asChild>
              <Link to="/dashboard/subscriptions/plans">Edit plans</Link>
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-muted-foreground bg-card border border-border rounded-xl">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading subscription snapshot…
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {stats.map((s) => (
                <StatCard key={s.title} {...s} />
              ))}
            </div>

            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {navCards.map((c) => (
                <Link
                  key={c.to}
                  to={c.to}
                  className="group bg-card border border-border rounded-xl p-5 shadow-card hover:shadow-elevated transition-all flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="rounded-lg bg-primary/10 p-2 text-primary">
                      <c.icon className="w-5 h-5" />
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                  </div>
                  <div>
                    <h2 className="font-display font-semibold text-foreground">{c.title}</h2>
                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{c.description}</p>
                  </div>
                  <span className="text-sm font-medium text-primary mt-auto">{c.cta}</span>
                </Link>
              ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-card border border-border rounded-xl overflow-hidden shadow-card">
                <div className="px-5 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <h3 className="font-display font-semibold text-foreground">Upcoming renewals</h3>
                    <p className="text-xs text-muted-foreground">Soonest subscription expiry dates across gyms.</p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/dashboard/subscriptions/gyms">Full directory</Link>
                  </Button>
                </div>
                {expiringRows.length === 0 ? (
                  <div className="p-10 text-center text-sm text-muted-foreground">No expiry dates on file yet.</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Gym</TableHead>
                        <TableHead>Plan</TableHead>
                        <TableHead>Expiry</TableHead>
                        <TableHead className="text-right">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {expiringRows.map(({ gym, status }) => (
                        <TableRow key={gym.id}>
                          <TableCell className="font-medium">{gym.name}</TableCell>
                          <TableCell className="text-muted-foreground capitalize">{gym.plan || '—'}</TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {gym.subscription_expiry
                              ? new Date(gym.subscription_expiry).toLocaleDateString('en-IN', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                })
                              : '—'}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge
                              variant={status === 'Expiring' ? 'secondary' : status === 'Overdue' ? 'destructive' : 'outline'}
                              className="font-normal"
                            >
                              {status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>

              <div className="bg-card border border-border rounded-xl p-5 shadow-card flex flex-col gap-4">
                <div>
                  <h3 className="font-display font-semibold text-foreground">Catalog snapshot</h3>
                  <p className="text-xs text-muted-foreground mt-1">{plans.length} published plans in the database.</p>
                </div>
                <ul className="space-y-3">
                  {plans.slice(0, 5).map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium truncate">{p.name}</span>
                      <span className="text-muted-foreground shrink-0">{p.price_display}</span>
                    </li>
                  ))}
                  {plans.length === 0 && <li className="text-sm text-muted-foreground">No plans yet — add your first tier.</li>}
                </ul>
                <Button variant="secondary" className="w-full mt-auto" asChild>
                  <Link to="/dashboard/subscriptions/plans">Manage catalog</Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
