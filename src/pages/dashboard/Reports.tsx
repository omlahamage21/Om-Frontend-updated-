import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import StatCard from '@/components/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Users, CreditCard, IndianRupee, Loader2, BarChart3, TrendingUp } from 'lucide-react';
import { gymService, type Gym } from '@/services/endpoints';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Bar, BarChart, XAxis, YAxis, CartesianGrid } from 'recharts';

export default function Reports() {
  const [stats, setStats] = useState<{
    total_members: number;
    total_gyms: number;
    total_payments: number;
    active_memberships: number;
  } | null>(null);
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([gymService.getDashboard(), gymService.list()])
      .then(([dashboardRes, listRes]) => {
        setStats(dashboardRes.data);
        setGyms(listRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  const chartData = gyms
    .slice(0, 10)
    .map((g) => ({ name: g.name.length > 15 ? g.name.slice(0, 15) + '…' : g.name, members: g.member_count ?? 0 }));

  const statCards = stats
    ? [
        { title: 'Total Gyms', value: stats.total_gyms, icon: <Building2 className="w-5 h-5" />, change: 'On platform', positive: true },
        { title: 'Total Members', value: stats.total_members, icon: <Users className="w-5 h-5" />, change: 'Across all gyms', positive: true },
        { title: 'Platform Revenue', value: formatCurrency(stats.total_payments), icon: <IndianRupee className="w-5 h-5" />, change: 'Lifetime', positive: true },
        { title: 'Active Memberships', value: stats.active_memberships, icon: <CreditCard className="w-5 h-5" />, change: 'Current', positive: true },
      ]
    : [];

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0 mb-6">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">Reports & Analytics</h2>
        <p className="text-muted-foreground text-sm">Platform overview and gym performance</p>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-muted-foreground mb-4">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading…
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((s) => (
          <StatCard key={s.title} {...s} />
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" /> Members by gym (top 10)
            </CardTitle>
            <CardDescription>Member count per gym</CardDescription>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 ? (
              <ChartContainer
                config={{
                  members: { label: 'Members', color: 'hsl(var(--primary))' },
                }}
                className="h-[280px] w-full"
              >
                <BarChart data={chartData} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="members" fill="var(--color-members)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            ) : (
              <div className="h-[280px] flex items-center justify-center text-muted-foreground">No gym data yet</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" /> Plan distribution
            </CardTitle>
            <CardDescription>Gyms by subscription plan</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {['basic', 'pro', 'enterprise'].map((plan) => {
                const count = gyms.filter((g) => (g.plan || 'basic') === plan).length;
                const pct = gyms.length ? Math.round((count / gyms.length) * 100) : 0;
                return (
                  <div key={plan}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="capitalize font-medium text-foreground">{plan}</span>
                      <span className="text-muted-foreground">{count} gyms ({pct}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            {gyms.length === 0 && !loading && (
              <div className="py-12 text-center text-muted-foreground">No gyms yet</div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
