import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import StatCard from '@/components/StatCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Building2, CreditCard, TrendingUp, IndianRupee, CheckCircle, RefreshCw, Loader2, Pencil } from 'lucide-react';
import { gymService, pricingService, type Gym, type PricingPlan } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';

function getPlanPriceDisplay(plans: PricingPlan[], gymPlan: string | undefined): string {
  if (!gymPlan) return '—';
  const key = gymPlan.toLowerCase();
  const found = plans.find(
    (p) =>
      p.name.toLowerCase() === key ||
      p.name.toLowerCase().replace(/\s+/g, '_').replace(/-/g, '') === key.replace(/-/g, '') ||
      p.name.toLowerCase().includes(key) ||
      key.includes(p.name.toLowerCase().split(/\s+/)[0]) ||
      p.id === key,
  );
  return found?.price_display ?? '—';
}

export default function Subscriptions() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [dashboardStats, setDashboardStats] = useState<{ total_payments: number; total_gyms: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [selected, setSelected] = useState<Gym | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ plan: 'basic', status: 'active', subscription_expiry: '' });
  const { toast } = useToast();

  const loadGyms = () => {
    setLoading(true);
    gymService
      .list()
      .then((res) => setGyms(res.data))
      .catch(() => setGyms([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadGyms();
  }, []);

  useEffect(() => {
    pricingService
      .list()
      .then((res) => setPlans(res.data || []))
      .catch(() => setPlans([]));
  }, []);

  useEffect(() => {
    gymService
      .getDashboard()
      .then((res) => setDashboardStats(res.data))
      .catch(() => setDashboardStats(null));
  }, []);

  const activeCount = gyms.filter((g) => g.status === 'active').length;
  const expiringSoon = gyms.filter((g) => {
    if (!g.subscription_expiry) return false;
    const d = new Date(g.subscription_expiry);
    const in30 = new Date();
    in30.setDate(in30.getDate() + 30);
    return d <= in30 && d >= new Date();
  }).length;
  const totalRevenue = dashboardStats?.total_payments ?? 0;
  const gymCount = gyms.length || (dashboardStats?.total_gyms ?? 0);
  const avgPerGym = gymCount ? Math.round(totalRevenue / gymCount) : 0;

  const stats = [
    { title: 'Platform Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, icon: <IndianRupee className="w-5 h-5" />, change: 'From database', positive: true },
    { title: 'Active Subscriptions', value: activeCount, icon: <CreditCard className="w-5 h-5" />, change: `${gyms.length} gyms total`, positive: true },
    { title: 'Expiring Soon', value: expiringSoon, icon: <RefreshCw className="w-5 h-5" />, change: 'Within 30 days', positive: false },
    { title: 'Avg. Revenue/Gym', value: `₹${avgPerGym.toLocaleString('en-IN')}`, icon: <TrendingUp className="w-5 h-5" />, change: gymCount ? 'From data' : '—', positive: true },
  ];

  const openManage = (gym: Gym) => {
    setSelected(gym);
    setForm({
      plan: gym.plan || 'basic',
      status: gym.status || 'active',
      subscription_expiry: gym.subscription_expiry ? gym.subscription_expiry.slice(0, 10) : '',
    });
    setEditOpen(true);
  };

  const handleSave = () => {
    if (!selected) return;
    setSubmitting(true);
    gymService
      .update(selected.id, {
        plan: form.plan,
        status: form.status,
        subscription_expiry: form.subscription_expiry || undefined,
      })
      .then(() => {
        toast({ title: 'Success', description: 'Subscription updated.' });
        setEditOpen(false);
        setSelected(null);
        loadGyms();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setSubmitting(false));
  };

  const formatExpiry = (d: string | null | undefined) => {
    if (!d) return '—';
    try {
      return new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return d;
    }
  };

  const getStatus = (gym: Gym) => {
    if (gym.status === 'suspended') return 'Suspended';
    if (!gym.subscription_expiry) return 'Active';
    const d = new Date(gym.subscription_expiry);
    if (d < new Date()) return 'Overdue';
    const in30 = new Date();
    in30.setDate(in30.getDate() + 30);
    if (d <= in30) return 'Expiring';
    return 'Active';
  };

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0">
      <div className="mb-6">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">Gym Subscriptions</h2>
        <p className="text-muted-foreground text-sm">Manage gym billing and plans</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s) => <StatCard key={s.title} {...s} />)}
      </div>

      {plans.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {plans.map((p) => (
            <div key={p.id} className="bg-card border border-border rounded-xl p-5 shadow-card hover:shadow-elevated transition-all">
              <h3 className="font-display font-bold text-foreground text-lg">{p.name}</h3>
              <p className="text-2xl font-bold text-primary font-display my-2">{p.price_display}</p>
              {p.period_label && <p className="text-xs text-muted-foreground">{p.period_label}</p>}
              <ul className="space-y-1.5 mt-3">
                {(p.features || []).map((f) => (
                  <li key={f} className="text-sm text-muted-foreground flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-primary shrink-0" /> {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <div className="bg-card border border-border rounded-xl shadow-card overflow-x-auto w-full max-w-full">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading…
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Gym</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Expiry</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {gyms.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell className="font-medium text-foreground">
                      <div className="flex items-center gap-2"><Building2 className="w-4 h-4 text-primary" />{g.name}</div>
                    </TableCell>
                    <TableCell><Badge variant="secondary">{g.plan || 'basic'}</Badge></TableCell>
                    <TableCell className="font-semibold">{getPlanPriceDisplay(plans, g.plan)}</TableCell>
                    <TableCell className="text-muted-foreground">{formatExpiry(g.subscription_expiry)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={getStatus(g) === 'Active' ? 'default' : getStatus(g) === 'Expiring' ? 'secondary' : 'destructive'}
                        className={getStatus(g) === 'Active' ? 'gradient-primary border-0 text-primary-foreground' : ''}
                      >
                        {getStatus(g)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => openManage(g)}>
                        <Pencil className="w-3.5 h-3.5 mr-1" /> Manage
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {gyms.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">No gym subscriptions yet.</div>
            )}
          </>
        )}
      </div>

      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manage Subscription</DialogTitle>
            <DialogDescription>{selected ? `${selected.name} — update plan and expiry` : ''}</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Plan</Label>
                <Select value={form.plan} onValueChange={(v) => setForm((f) => ({ ...f, plan: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="basic">Basic</SelectItem>
                    <SelectItem value="pro">Pro</SelectItem>
                    <SelectItem value="enterprise">Enterprise</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Subscription expiry</Label>
                <Input
                  type="date"
                  value={form.subscription_expiry}
                  onChange={(e) => setForm((f) => ({ ...f, subscription_expiry: e.target.value }))}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
