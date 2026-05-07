import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Building2,
  CreditCard,
  TrendingUp,
  IndianRupee,
  CheckCircle,
  RefreshCw,
  Loader2,
  Pencil,
  Download,
  CalendarPlus,
  ChevronRight,
  MoreHorizontal,
  FileText,
  LayoutDashboard,
  Users,
  ScrollText,
  ExternalLink,
  Copy,
  CalendarClock,
} from 'lucide-react';
import {
  gymService,
  pricingService,
  auditService,
  userService,
  type Gym,
  type PricingPlan,
  type AuditEvent,
} from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';

type RazorpayGymOrder = {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  plan_id: string | null;
  payment_id: string | null;
  created_at: string;
  paid_at: string | null;
  billing_mode: string | null;
  duration_months: number | null;
  duration_days: number | null;
};

type GymAdminRow = { id: string; name: string; email: string; role: string };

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

function matchPlan(plans: PricingPlan[], gymPlan: string | undefined): PricingPlan | undefined {
  if (!gymPlan) return undefined;
  const key = gymPlan.toLowerCase();
  return plans.find(
    (p) =>
      p.name.toLowerCase() === key ||
      p.name.toLowerCase().replace(/\s+/g, '_').replace(/-/g, '') === key.replace(/-/g, '') ||
      p.name.toLowerCase().includes(key) ||
      key.includes(p.name.toLowerCase().split(/\s+/)[0]) ||
      p.id === key,
  );
}

function toDate(value: string | null | undefined): Date | null {
  if (value == null || value === '') return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatInrPaise(paise: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    paise / 100,
  );
}

function expiryDetail(d: Date | null): { line: string; hint: string } {
  if (!d) return { line: 'Not set', hint: 'No renewal date on file' };
  const now = new Date();
  const ms = d.getTime() - now.getTime();
  const days = Math.ceil(ms / 86400000);
  const line = d.toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
  if (days < 0) return { line, hint: `${Math.abs(days)} day(s) overdue` };
  if (days === 0) return { line, hint: 'Expires today' };
  return { line, hint: `Renews in ${days} day(s)` };
}

function printSubscriptionInvoice(params: {
  gym: Gym;
  catalogPlan: PricingPlan | undefined;
  orders: RazorpayGymOrder[];
}) {
  const { gym, catalogPlan, orders } = params;
  const exp = toDate(gym.subscription_expiry);
  const lastPaid = orders.find((o) => o.status === 'paid');
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Subscription — ${escapeHtml(gym.name)}</title>
  <style>
    body{font-family:system-ui,sans-serif;max-width:720px;margin:24px auto;padding:24px;color:#111}
    h1{font-size:1.25rem;margin:0 0 8px}
    .muted{color:#666;font-size:0.875rem}
    table{width:100%;border-collapse:collapse;margin-top:16px}
    th,td{text-align:left;padding:8px;border-bottom:1px solid #eee;font-size:0.875rem}
    .amount{font-variant-numeric:tabular-nums}
  </style></head><body>
  <h1>GymPoint — subscription summary</h1>
  <p class="muted">Generated ${new Date().toLocaleString('en-IN')}</p>
  <table>
    <tr><th>Gym</th><td>${escapeHtml(gym.name)}</td></tr>
    <tr><th>Gym ID</th><td class="amount">${escapeHtml(gym.id)}</td></tr>
    <tr><th>Address</th><td>${escapeHtml(gym.address || '—')}</td></tr>
    <tr><th>Plan key</th><td>${escapeHtml(gym.plan || '—')}</td></tr>
    <tr><th>Catalog tier</th><td>${escapeHtml(catalogPlan?.name || '—')}</td></tr>
    <tr><th>Display price</th><td>${escapeHtml(catalogPlan?.price_display || getPlanPriceDisplay([], gym.plan))}</td></tr>
    <tr><th>Account status</th><td>${escapeHtml(gym.status || '—')}</td></tr>
    <tr><th>Verification</th><td>${gym.is_verified === false ? 'Pending' : 'Verified'}</td></tr>
    <tr><th>Subscription expiry</th><td>${exp ? exp.toLocaleString('en-IN') : 'Not set'}</td></tr>
    <tr><th>Trial ends</th><td>${gym.trial_expires_at ? new Date(gym.trial_expires_at).toLocaleString('en-IN') : '—'}</td></tr>
    <tr><th>Members (cached)</th><td>${gym.member_count ?? '—'}</td></tr>
  </table>
  ${
    lastPaid
      ? `<h2 style="margin-top:24px;font-size:1rem">Latest recorded payment</h2>
  <table>
    <tr><th>Order</th><td class="amount">${escapeHtml(lastPaid.order_id)}</td></tr>
    <tr><th>Amount</th><td>${formatInrPaise(lastPaid.amount)} ${escapeHtml(lastPaid.currency)}</td></tr>
    <tr><th>Status</th><td>${escapeHtml(lastPaid.status)}</td></tr>
    <tr><th>Paid at</th><td>${lastPaid.paid_at ? new Date(lastPaid.paid_at).toLocaleString('en-IN') : '—'}</td></tr>
  </table>`
      : '<p class="muted" style="margin-top:16px">No Razorpay subscription payments on file for this gym admin account.</p>'
  }
  </body></html>`;
  const w = window.open('', '_blank', 'noopener,noreferrer');
  if (!w) return;
  w.document.write(html);
  w.document.close();
  w.focus();
  w.print();
}

function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

type StatusFilter = 'all' | 'active' | 'expiring' | 'overdue' | 'suspended';
const SORT_KEYS = ['expiry_soonest', 'expiry_latest', 'name', 'plan'] as const;
type SortKey = (typeof SORT_KEYS)[number];
const PAGE_SIZES = [10, 20, 50] as const;
type PageSize = (typeof PAGE_SIZES)[number];
const EXTEND_DAYS = [30, 90, 365] as const;
type ExtendDays = (typeof EXTEND_DAYS)[number];

export default function Subscriptions() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [dashboardStats, setDashboardStats] = useState<{ total_payments: number; total_gyms: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [detailGym, setDetailGym] = useState<Gym | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [razorpayOrders, setRazorpayOrders] = useState<RazorpayGymOrder[]>([]);
  const [auditItems, setAuditItems] = useState<AuditEvent[]>([]);
  const [gymAdmins, setGymAdmins] = useState<GymAdminRow[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ plan: 'basic', status: 'active', subscription_expiry: '' });
  const { toast } = useToast();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [sort, setSort] = useState<SortKey>('expiry_soonest');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(10);
  const [extendOpen, setExtendOpen] = useState(false);
  const [extendTarget, setExtendTarget] = useState<Gym | null>(null);
  const [extendDays, setExtendDays] = useState<ExtendDays>(30);

  const loadGyms = useCallback(() => {
    setLoading(true);
    setListError(null);
    gymService
      .list()
      .then((res) => setGyms(res.data ?? []))
      .catch((err) => {
        setGyms([]);
        const msg = getApiErrorMessage(err);
        setListError(msg);
        toast({ title: 'Could not load gyms', description: msg, variant: 'destructive' });
      })
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    loadGyms();
  }, [loadGyms]);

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

  const planFilterOptions = useMemo(() => {
    const s = new Set<string>();
    gyms.forEach((g) => {
      if (g.plan) s.add(g.plan);
    });
    return ['all', ...Array.from(s).sort((a, b) => a.localeCompare(b))];
  }, [gyms]);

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

  const loadSheetData = async (gymId: string) => {
    setDetailLoading(true);
    try {
      const [gRes, oRes, aRes, uRes] = await Promise.all([
        gymService.get(gymId),
        gymService.razorpayOrdersForGym(gymId),
        auditService.list({ gym_id: gymId, limit: 40, offset: 0 }),
        userService.list({ gym_id: gymId, role: 'gym_admin' }),
      ]);
      setDetailGym(gRes.data);
      setRazorpayOrders(oRes.data ?? []);
      setAuditItems(aRes.data?.items ?? []);
      const admins = (uRes.data ?? []).map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
      }));
      setGymAdmins(admins);
    } catch (err) {
      toast({ title: 'Could not load gym details', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setDetailLoading(false);
    }
  };

  const openManage = (g: Gym) => {
    setDetailGym(g);
    setForm({
      plan: g.plan || 'basic',
      status: g.status || 'active',
      subscription_expiry: g.subscription_expiry ? g.subscription_expiry.slice(0, 10) : '',
    });
    setSheetOpen(true);
    loadSheetData(g.id);
  };

  const handleSave = () => {
    if (!detailGym) return;
    setSubmitting(true);
    gymService
      .update(detailGym.id, {
        plan: form.plan,
        status: form.status,
        subscription_expiry: form.subscription_expiry || undefined,
      })
      .then(() => {
        toast({ title: 'Saved', description: 'Subscription updated in the database.' });
        setSheetOpen(false);
        setDetailGym(null);
        loadGyms();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setSubmitting(false));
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = gyms;
    if (planFilter !== 'all') list = list.filter((g) => (g.plan || 'basic') === planFilter);
    if (statusFilter !== 'all') {
      list = list.filter((g) => {
        const s = getStatus(g);
        if (statusFilter === 'active') return s === 'Active';
        if (statusFilter === 'expiring') return s === 'Expiring';
        if (statusFilter === 'overdue') return s === 'Overdue';
        if (statusFilter === 'suspended') return s === 'Suspended';
        return true;
      });
    }
    if (q) {
      list = list.filter((g) => {
        const hay = `${g.name} ${g.address || ''} ${g.city || ''} ${g.plan || ''} ${g.status || ''} ${g.id}`.toLowerCase();
        return hay.includes(q);
      });
    }
    const toTs = (s: string | null | undefined) => (s ? new Date(s).getTime() : Number.POSITIVE_INFINITY);
    if (sort === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'plan') return [...list].sort((a, b) => (a.plan || 'basic').localeCompare(b.plan || 'basic'));
    if (sort === 'expiry_latest') return [...list].sort((a, b) => toTs(b.subscription_expiry) - toTs(a.subscription_expiry));
    return [...list].sort((a, b) => toTs(a.subscription_expiry) - toTs(b.subscription_expiry));
  }, [gyms, query, planFilter, statusFilter, sort]);

  useEffect(() => {
    setPage(1);
  }, [query, planFilter, statusFilter, sort, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const exportCsv = () => {
    const rows = filtered.map((g) => ({
      id: g.id,
      name: g.name,
      plan: g.plan || 'basic',
      amount: getPlanPriceDisplay(plans, g.plan),
      expiry_iso: g.subscription_expiry || '',
      expiry_display: expiryDetail(toDate(g.subscription_expiry)).line,
      status: getStatus(g),
      account_status: g.status || 'active',
      verified: g.is_verified === false ? 'pending' : 'verified',
      members: g.member_count ?? '',
    }));
    const header = Object.keys(rows[0] || { id: '' }).join(',');
    const esc = (v: unknown) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const lines = rows.map((r) => Object.values(r).map(esc).join(','));
    const csv = [header, ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subscriptions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openExtend = (gym: Gym) => {
    setExtendTarget(gym);
    setExtendDays(30);
    setExtendOpen(true);
  };

  const applyExtend = async () => {
    if (!extendTarget) return;
    setSubmitting(true);
    try {
      const base = extendTarget.subscription_expiry ? new Date(extendTarget.subscription_expiry) : new Date();
      const next = new Date(base.getTime());
      next.setDate(next.getDate() + extendDays);
      await gymService.update(extendTarget.id, {
        subscription_expiry: next.toISOString(),
      });
      toast({ title: 'Subscription extended', description: `${extendTarget.name} extended by ${extendDays} days.` });
      setExtendOpen(false);
      setExtendTarget(null);
      loadGyms();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const catalogForDetail = useMemo(() => matchPlan(plans, detailGym?.plan), [plans, detailGym?.plan]);

  const planSelectOptions = useMemo(() => {
    const set = new Set<string>();
    plans.forEach((p) => set.add(p.name));
    ['basic', 'pro', 'enterprise'].forEach((x) => set.add(x));
    if (detailGym?.plan) set.add(detailGym.plan);
    if (form.plan) set.add(form.plan);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [plans, detailGym?.plan, form.plan]);

  const copyId = (id: string) => {
    void navigator.clipboard.writeText(id);
    toast({ title: 'Copied', description: 'Gym ID copied to clipboard.' });
  };

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0">
        <div className="mb-6">
          <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-2" aria-label="Breadcrumb">
            <Link to="/dashboard/subscriptions" className="hover:text-foreground transition-colors">
              Subscriptions
            </Link>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            <span className="text-foreground font-medium">Gym directory</span>
          </nav>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">Gym directory</h2>
          <p className="text-muted-foreground text-sm">
            Live data from <code className="text-xs bg-muted px-1 rounded">GET /gym/list</code>. Expiry uses{' '}
            <span className="font-medium text-foreground">subscription_expiry</span> on each gym document.
          </p>
        </div>

        {listError && (
          <div className="mb-4 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {listError}
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map((s) => (
            <StatCard key={s.title} {...s} />
          ))}
        </div>

        {plans.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {plans.map((p) => (
              <div key={p.id} className="bg-card border border-border rounded-xl p-5 shadow-card hover:shadow-elevated transition-all">
                <h3 className="font-display font-bold text-foreground text-lg">{p.name}</h3>
                <p className="text-2xl font-bold text-primary font-display my-2">{p.price_display}</p>
                {p.period_label && <p className="text-xs text-muted-foreground">{p.period_label}</p>}
                <ul className="space-y-1.5 mt-3">
                  {(p.features || []).slice(0, 5).map((f) => (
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
              <div className="p-4 sm:p-5 border-b border-border flex flex-col lg:flex-row gap-3 lg:items-center">
                <div className="flex-1 min-w-0">
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search gyms (name, address, plan, id)..."
                    className="bg-background"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
                  <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
                    <SelectTrigger className="w-full sm:w-[170px] bg-background">
                      <SelectValue placeholder="Subscription status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="expiring">Expiring (30d)</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={planFilter} onValueChange={setPlanFilter}>
                    <SelectTrigger className="w-full sm:w-[160px] bg-background">
                      <SelectValue placeholder="Plan" />
                    </SelectTrigger>
                    <SelectContent>
                      {planFilterOptions.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p === 'all' ? 'All plans' : p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
                    <SelectTrigger className="w-full sm:w-[190px] bg-background">
                      <SelectValue placeholder="Sort" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="expiry_soonest">Expiry (soonest)</SelectItem>
                      <SelectItem value="expiry_latest">Expiry (latest)</SelectItem>
                      <SelectItem value="name">Gym name (A–Z)</SelectItem>
                      <SelectItem value="plan">Plan (A–Z)</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v) as PageSize)}>
                    <SelectTrigger className="w-full sm:w-[140px] bg-background">
                      <SelectValue placeholder="Page size" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10 / page</SelectItem>
                      <SelectItem value="20">20 / page</SelectItem>
                      <SelectItem value="50">50 / page</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" onClick={exportCsv} disabled={filtered.length === 0}>
                    <Download className="w-4 h-4 mr-2" /> Export
                  </Button>
                </div>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Gym</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Expiry</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right w-[200px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paged.map((g) => {
                    const exp = toDate(g.subscription_expiry);
                    const expText = expiryDetail(exp);
                    return (
                      <TableRow key={g.id}>
                        <TableCell className="font-medium text-foreground">
                          <div className="flex items-center gap-2 min-w-0">
                            <Building2 className="w-4 h-4 text-primary shrink-0" />
                            <span className="truncate">{g.name}</span>
                          </div>
                          <p className="text-xs text-muted-foreground font-mono mt-0.5 truncate">{g.id}</p>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="font-normal">
                            {g.plan || 'basic'}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-semibold whitespace-nowrap">{getPlanPriceDisplay(plans, g.plan)}</TableCell>
                        <TableCell>
                          <div className="text-sm text-foreground">{expText.line}</div>
                          <div className="text-xs text-muted-foreground">{expText.hint}</div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={getStatus(g) === 'Active' ? 'default' : getStatus(g) === 'Expiring' ? 'secondary' : 'destructive'}
                            className={getStatus(g) === 'Active' ? 'gradient-primary border-0 text-primary-foreground' : ''}
                          >
                            {getStatus(g)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="More actions">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuItem onClick={() => openManage(g)}>
                                  <Pencil className="w-4 h-4 mr-2" /> Manage subscription
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => openExtend(g)}>
                                  <CalendarPlus className="w-4 h-4 mr-2" /> Extend renewal
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() =>
                                    printSubscriptionInvoice({
                                      gym: g,
                                      catalogPlan: matchPlan(plans, g.plan),
                                      orders: [],
                                    })
                                  }
                                >
                                  <FileText className="w-4 h-4 mr-2" /> Quick invoice (summary)
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                  <Link to={`/dashboard/members?gym=${g.id}`} className="flex items-center cursor-pointer">
                                    <Users className="w-4 h-4 mr-2" /> Members (this gym)
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link to={`/dashboard/audit-log?gym_id=${g.id}`} className="flex items-center cursor-pointer">
                                    <ScrollText className="w-4 h-4 mr-2" /> Audit log (filtered)
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link to="/dashboard" className="flex items-center cursor-pointer">
                                    <LayoutDashboard className="w-4 h-4 mr-2" /> Platform dashboard
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link to="/dashboard/gyms" className="flex items-center cursor-pointer">
                                    <ExternalLink className="w-4 h-4 mr-2" /> Gyms & verification
                                  </Link>
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                            <Button variant="outline" size="sm" onClick={() => openExtend(g)}>
                              Extend
                            </Button>
                            <Button size="sm" className="gradient-primary border-0 text-primary-foreground" onClick={() => openManage(g)}>
                              Manage
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              {filtered.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">No gym subscriptions match your filters.</div>
              )}

              {filtered.length > 0 && (
                <div className="p-4 sm:p-5 border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="text-sm text-muted-foreground">
                    Page <span className="font-medium text-foreground">{page}</span> of{' '}
                    <span className="font-medium text-foreground">{totalPages}</span> •{' '}
                    <span className="font-medium text-foreground">{filtered.length}</span> total
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>
                      Prev
                    </Button>
                    <Button variant="outline" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Sheet open={sheetOpen} onOpenChange={(o) => { setSheetOpen(o); if (!o) { setDetailGym(null); setRazorpayOrders([]); setAuditItems([]); setGymAdmins([]); } }}>
        <SheetContent side="right" className="w-full sm:max-w-xl lg:max-w-2xl flex flex-col p-0 gap-0 overflow-hidden">
          <SheetHeader className="px-6 pt-6 pb-2 border-b border-border text-left space-y-1">
            <SheetTitle className="pr-8">{detailGym?.name ?? 'Gym'}</SheetTitle>
            <SheetDescription className="flex flex-wrap items-center gap-2">
              {detailGym && (
                <>
                  <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded">{detailGym.id}</span>
                  <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => copyId(detailGym.id)}>
                    <Copy className="w-3.5 h-3.5" />
                  </Button>
                </>
              )}
            </SheetDescription>
          </SheetHeader>

          <ScrollArea className="flex-1 min-h-0">
            <div className="px-6 py-4 space-y-4">
              {detailLoading && (
                <div className="flex items-center gap-2 text-muted-foreground text-sm">
                  <Loader2 className="w-4 h-4 animate-spin" /> Loading gym record, payments, and audit…
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link to={`/dashboard/members?gym=${detailGym?.id ?? ''}`}>
                    <Users className="w-3.5 h-3.5 mr-1" /> Members
                  </Link>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link to={`/dashboard/audit-log?gym_id=${detailGym?.id ?? ''}`}>
                    <ScrollText className="w-3.5 h-3.5 mr-1" /> Audit
                  </Link>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/dashboard">
                    <LayoutDashboard className="w-3.5 h-3.5 mr-1" /> Overview
                  </Link>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/dashboard/gyms">
                    <Building2 className="w-3.5 h-3.5 mr-1" /> Gyms
                  </Link>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  type="button"
                  disabled={!detailGym}
                  onClick={() =>
                    detailGym &&
                    printSubscriptionInvoice({
                      gym: detailGym,
                      catalogPlan: catalogForDetail,
                      orders: razorpayOrders,
                    })
                  }
                >
                  <FileText className="w-3.5 h-3.5 mr-1" /> Invoice / PDF
                </Button>
              </div>

              <Tabs defaultValue="subscription" className="w-full">
                <TabsList className="grid w-full grid-cols-3 h-auto gap-1">
                  <TabsTrigger value="subscription">Subscription</TabsTrigger>
                  <TabsTrigger value="billing">Billing</TabsTrigger>
                  <TabsTrigger value="activity">Activity</TabsTrigger>
                </TabsList>

                <TabsContent value="subscription" className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="rounded-lg border border-border p-3 space-y-1">
                      <p className="text-xs text-muted-foreground">Address</p>
                      <p className="font-medium">{detailGym?.address || '—'}</p>
                      {detailGym?.city && <p className="text-xs text-muted-foreground">{detailGym.city}</p>}
                    </div>
                    <div className="rounded-lg border border-border p-3 space-y-1">
                      <p className="text-xs text-muted-foreground">Members on file</p>
                      <p className="text-2xl font-display font-bold">{detailGym?.member_count ?? '—'}</p>
                    </div>
                    <div className="rounded-lg border border-border p-3 space-y-1">
                      <p className="text-xs text-muted-foreground">Verification</p>
                      <Badge variant={detailGym?.is_verified === false ? 'secondary' : 'default'}>
                        {detailGym?.is_verified === false ? 'Pending' : 'Verified'}
                      </Badge>
                      {detailGym?.verified_at && (
                        <p className="text-xs text-muted-foreground">
                          {new Date(detailGym.verified_at).toLocaleString('en-IN')}
                        </p>
                      )}
                    </div>
                    <div className="rounded-lg border border-border p-3 space-y-1">
                      <p className="text-xs text-muted-foreground">Created</p>
                      <p className="font-medium">
                        {detailGym?.created_at ? new Date(detailGym.created_at).toLocaleString('en-IN') : '—'}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-border bg-muted/30 p-3">
                    <div className="flex items-start gap-2">
                      <CalendarClock className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium">Expiry & trial (read-only)</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Subscription: {expiryDetail(toDate(detailGym?.subscription_expiry)).line} —{' '}
                          {expiryDetail(toDate(detailGym?.subscription_expiry)).hint}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Trial ends:{' '}
                          {detailGym?.trial_expires_at
                            ? new Date(detailGym.trial_expires_at).toLocaleString('en-IN')
                            : '—'}
                        </p>
                        <p className="text-xs text-muted-foreground">subscription_status: {detailGym?.subscription_status ?? '—'}</p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Plan key</Label>
                      <Select value={form.plan} onValueChange={(v) => setForm((f) => ({ ...f, plan: v }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {planSelectOptions.map((p) => {
                            const cat = plans.find((x) => x.name === p);
                            return (
                              <SelectItem key={p} value={p}>
                                {cat ? `${cat.name} (${cat.price_display})` : p}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        Catalog match: {catalogForDetail ? `${catalogForDetail.name} — ${catalogForDetail.price_display}` : '—'}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label>Account status</Label>
                      <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="suspended">Suspended</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Subscription renewal date</Label>
                      <Input
                        type="date"
                        value={form.subscription_expiry}
                        onChange={(e) => setForm((f) => ({ ...f, subscription_expiry: e.target.value }))}
                      />
                      <p className="text-xs text-muted-foreground">Persisted as <code className="text-xs">subscription_expiry</code> on the gym document.</p>
                    </div>
                  </div>

                  {gymAdmins.length > 0 && (
                    <div className="space-y-2">
                      <Label className="text-muted-foreground">Gym admin accounts</Label>
                      <ul className="text-sm space-y-1 border border-border rounded-lg p-3 bg-background">
                        {gymAdmins.map((a) => (
                          <li key={a.id} className="flex justify-between gap-2">
                            <span className="font-medium truncate">{a.name}</span>
                            <span className="text-muted-foreground truncate text-xs">{a.email}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="billing" className="mt-4 space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Razorpay orders created by this gym&apos;s admin users (subscription checkout).
                  </p>
                  {razorpayOrders.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-6 text-center border border-dashed rounded-lg">No orders yet.</p>
                  ) : (
                    <div className="rounded-lg border border-border overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Order</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Paid</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {razorpayOrders.map((o) => (
                            <TableRow key={o.id}>
                              <TableCell className="font-mono text-xs max-w-[120px] truncate">{o.order_id}</TableCell>
                              <TableCell className="whitespace-nowrap">{formatInrPaise(o.amount)}</TableCell>
                              <TableCell>
                                <Badge variant={o.status === 'paid' ? 'default' : 'secondary'}>{o.status}</Badge>
                              </TableCell>
                              <TableCell className="text-xs text-muted-foreground">
                                {o.paid_at ? new Date(o.paid_at).toLocaleString('en-IN') : '—'}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="activity" className="mt-4 space-y-3">
                  <p className="text-sm text-muted-foreground">Recent audit events scoped to this gym.</p>
                  {auditItems.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-6 text-center border border-dashed rounded-lg">No audit entries.</p>
                  ) : (
                    <ul className="space-y-2 text-sm">
                      {auditItems.slice(0, 25).map((e) => (
                        <li key={e.id} className="border border-border rounded-lg p-3 bg-muted/20">
                          <div className="flex justify-between gap-2">
                            <span className="font-medium">{e.action}</span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(e.created_at).toLocaleString('en-IN')}
                            </span>
                          </div>
                          {e.summary && <p className="text-xs text-muted-foreground mt-1">{e.summary}</p>}
                        </li>
                      ))}
                    </ul>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </ScrollArea>

          <SheetFooter className="px-6 py-4 border-t border-border bg-muted/20 flex-row gap-2 sm:justify-end">
            <Button variant="outline" onClick={() => setSheetOpen(false)}>
              Close
            </Button>
            <Button onClick={handleSave} disabled={submitting || !detailGym} className="gradient-primary border-0 text-primary-foreground">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save changes'}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Dialog open={extendOpen} onOpenChange={(open) => { setExtendOpen(open); if (!open) setExtendTarget(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Extend subscription</DialogTitle>
            <DialogDescription>
              {extendTarget ? `${extendTarget.name} — add days to the current renewal date.` : ''}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Extend by</Label>
              <Select value={String(extendDays)} onValueChange={(v) => setExtendDays(Number(v) as ExtendDays)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 days</SelectItem>
                  <SelectItem value="90">90 days</SelectItem>
                  <SelectItem value="365">365 days</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="text-sm text-muted-foreground">
              Current expiry:{' '}
              <span className="font-medium text-foreground">
                {expiryDetail(toDate(extendTarget?.subscription_expiry)).line}
              </span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExtendOpen(false)}>
              Cancel
            </Button>
            <Button onClick={applyExtend} disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
