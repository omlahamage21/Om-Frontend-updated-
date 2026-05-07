import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Loader2,
  CreditCard,
  Plus,
  Pencil,
  Trash2,
  MoreHorizontal,
  IndianRupee,
  Star,
  Download,
  Copy,
  ChevronRight,
  Info,
} from 'lucide-react';
import { pricingService, type PricingPlan } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';

type FeaturedFilter = 'all' | 'featured' | 'standard';
type SortKey = 'sort_order' | 'name' | 'price';
type PageSize = 9 | 12 | 24;

function formatInrFromPaise(paise: number | null | undefined): string {
  if (paise == null || Number.isNaN(Number(paise))) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(paise) / 100);
}

type PlanForm = {
  name: string;
  price_display: string;
  period_label: string;
  annual_display: string;
  annual_display_alt: string;
  description: string;
  features: string[];
  cta_label: string;
  is_featured: boolean;
  sort_order: number;
  amount_paise: string;
  yearly_amount_paise: string;
  max_members: string;
  max_trainers: string;
  /** Billing cycle length in days (synced to `duration_days` in API). */
  duration_days: string;
};

const emptyForm: PlanForm = {
  name: '',
  price_display: '',
  period_label: '/month',
  annual_display: '',
  annual_display_alt: '',
  description: '',
  features: [''],
  cta_label: '',
  is_featured: false,
  sort_order: 0,
  amount_paise: '',
  yearly_amount_paise: '',
  max_members: '',
  max_trainers: '',
  duration_days: '30',
};

function planToForm(p: PricingPlan | null): PlanForm {
  if (!p) return { ...emptyForm };
  return {
    name: p.name,
    price_display: p.price_display ?? '',
    period_label: p.period_label ?? '/month',
    annual_display: p.annual_display ?? '',
    annual_display_alt: p.annual_display_alt ?? '',
    description: p.description ?? '',
    features: p.features?.length ? p.features : [''],
    cta_label: p.cta_label ?? '',
    is_featured: p.is_featured ?? false,
    sort_order: p.sort_order ?? 0,
    amount_paise: p.amount_paise != null ? String(p.amount_paise) : '',
    yearly_amount_paise: p.yearly_amount_paise != null ? String(p.yearly_amount_paise) : '',
    max_members: p.max_members != null ? String(p.max_members) : '',
    max_trainers: p.max_trainers != null ? String(p.max_trainers) : '',
    duration_days: p.duration_days != null ? String(p.duration_days) : '30',
  };
}

function formToPayload(f: PlanForm) {
  const features = f.features.map((s) => s.trim()).filter(Boolean);
  if (!features.length) features.push('Included');
  const duration = Math.min(3650, Math.max(1, parseInt(f.duration_days.trim() || '30', 10) || 30));
  const payload = {
    name: f.name.trim(),
    price_display: f.price_display.trim(),
    period_label: f.period_label.trim() || '/month',
    annual_display: f.annual_display.trim() || null,
    annual_display_alt: f.annual_display_alt.trim() || null,
    description: f.description.trim(),
    features,
    cta_label: f.cta_label.trim() || null,
    is_featured: f.is_featured,
    sort_order: f.sort_order,
    amount_paise: f.amount_paise.trim() ? parseInt(f.amount_paise, 10) : null,
    yearly_amount_paise: f.yearly_amount_paise.trim() ? parseInt(f.yearly_amount_paise, 10) : null,
    max_members: f.max_members.trim() === '' ? null : parseInt(f.max_members, 10),
    max_trainers: f.max_trainers.trim() === '' ? null : parseInt(f.max_trainers, 10),
    duration_days: duration,
  };
  return payload;
}

function validatePlanForm(f: PlanForm): string | null {
  if (!f.name.trim()) return 'Plan name is required.';
  if (!f.price_display.trim()) return 'Price display is required.';
  if (!f.description.trim()) return 'Description is required.';
  if (f.amount_paise.trim()) {
    const n = parseInt(f.amount_paise, 10);
    if (Number.isNaN(n) || n < 100) return 'Razorpay monthly amount must be at least 100 paise (₹1).';
  }
  if (f.yearly_amount_paise.trim()) {
    const n = parseInt(f.yearly_amount_paise, 10);
    if (Number.isNaN(n) || n < 100) return 'Yearly total must be at least 100 paise (₹1).';
  }
  const dur = parseInt(f.duration_days.trim() || '30', 10);
  if (Number.isNaN(dur) || dur < 1 || dur > 3650) return 'Billing cycle must be between 1 and 3650 days.';
  if (f.max_members.trim()) {
    const n = parseInt(f.max_members, 10);
    if (Number.isNaN(n) || n < 1) return 'Max members must be a positive integer or empty for unlimited.';
  }
  if (f.max_trainers.trim()) {
    const n = parseInt(f.max_trainers, 10);
    if (Number.isNaN(n) || n < 1) return 'Max trainers must be a positive integer or empty for unlimited.';
  }
  return null;
}

export default function PlansManage() {
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<PricingPlan | null>(null);
  const [form, setForm] = useState<PlanForm>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  // Professional list controls
  const [query, setQuery] = useState('');
  const [featuredFilter, setFeaturedFilter] = useState<FeaturedFilter>('all');
  const [sort, setSort] = useState<SortKey>('sort_order');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(12);

  const loadPlans = () => {
    setLoading(true);
    pricingService
      .list()
      .then((res) => setPlans(res.data ?? []))
      .catch((err) => {
        toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
        setPlans([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = plans;
    if (featuredFilter === 'featured') list = list.filter((p) => !!p.is_featured);
    if (featuredFilter === 'standard') list = list.filter((p) => !p.is_featured);
    if (q) {
      list = list.filter((p) => {
        const hay = `${p.name} ${p.price_display} ${p.description} ${(p.features || []).join(' ')}`.toLowerCase();
        return hay.includes(q);
      });
    }
    const byAmount = (p: PricingPlan) => (p.amount_paise == null ? Number.POSITIVE_INFINITY : Number(p.amount_paise));
    const bySort = (p: PricingPlan) => Number(p.sort_order ?? 0);
    if (sort === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'price') return [...list].sort((a, b) => byAmount(a) - byAmount(b));
    // default: sort_order then featured
    return [...list].sort((a, b) => {
      const fa = a.is_featured ? 1 : 0;
      const fb = b.is_featured ? 1 : 0;
      if (fb !== fa) return fb - fa; // featured first
      const sa = bySort(a);
      const sb = bySort(b);
      if (sa !== sb) return sa - sb;
      return a.name.localeCompare(b.name);
    });
  }, [plans, query, featuredFilter, sort]);

  useEffect(() => {
    setPage(1);
  }, [query, featuredFilter, sort, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const exportCsv = () => {
    const rows = filtered.map((p) => ({
      id: p.id,
      name: p.name,
      price_display: p.price_display,
      period_label: p.period_label,
      amount_paise: p.amount_paise ?? '',
      yearly_amount_paise: p.yearly_amount_paise ?? '',
      duration_days: p.duration_days ?? 30,
      max_members: p.max_members ?? '',
      max_trainers: p.max_trainers ?? '',
      is_featured: p.is_featured ? 'true' : 'false',
      sort_order: p.sort_order ?? 0,
      features_count: (p.features || []).length,
      description: p.description,
    }));
    const header = Object.keys(rows[0] || { id: '' }).join(',');
    const esc = (v: unknown) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const lines = rows.map((r) => Object.values(r).map(esc).join(','));
    const csv = [header, ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `plans-pricing-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openCreate = () => {
    setForm(emptyForm);
    setSelected(null);
    setCreateOpen(true);
  };

  const openEdit = (p: PricingPlan) => {
    setSelected(p);
    setForm(planToForm(p));
    setEditOpen(true);
  };

  const openDelete = (p: PricingPlan) => {
    setSelected(p);
    setDeleteOpen(true);
  };

  const duplicatePlan = (p: PricingPlan) => {
    const base = planToForm(p);
    setSelected(null);
    setForm({
      ...base,
      name: `${base.name} (Copy)`,
      is_featured: false,
    });
    setCreateOpen(true);
  };

  const handleCreate = () => {
    const err = validatePlanForm(form);
    if (err) {
      toast({ title: 'Validation', description: err, variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    pricingService
      .create(formToPayload(form))
      .then(() => {
        toast({ title: 'Success', description: 'Plan created.' });
        setCreateOpen(false);
        setForm(emptyForm);
        loadPlans();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setSubmitting(false));
  };

  const handleUpdate = () => {
    if (!selected) return;
    const err = validatePlanForm(form);
    if (err) {
      toast({ title: 'Validation', description: err, variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    pricingService
      .update(selected.id, formToPayload(form))
      .then(() => {
        toast({ title: 'Success', description: 'Plan updated.' });
        setEditOpen(false);
        setSelected(null);
        loadPlans();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setSubmitting(false));
  };

  const handleDelete = () => {
    if (!selected) return;
    setDeleting(true);
    pricingService
      .delete(selected.id)
      .then(() => {
        toast({ title: 'Success', description: 'Plan deleted.' });
        setDeleteOpen(false);
        setSelected(null);
        loadPlans();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setDeleting(false));
  };

  const setFeature = (index: number, value: string) => {
    setForm((prev) => {
      const next = [...prev.features];
      next[index] = value;
      return { ...prev, features: next };
    });
  };

  const addFeature = () => {
    setForm((prev) => ({ ...prev, features: [...prev.features, ''] }));
  };

  const removeFeature = (index: number) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const PlanFormFields = () => (
    <Tabs defaultValue="basics" className="w-full">
      <TabsList className="grid w-full grid-cols-3 h-auto gap-1 sm:flex sm:flex-wrap">
        <TabsTrigger value="basics" className="text-xs sm:text-sm">
          Basics
        </TabsTrigger>
        <TabsTrigger value="billing" className="text-xs sm:text-sm">
          Checkout & limits
        </TabsTrigger>
        <TabsTrigger value="marketing" className="text-xs sm:text-sm">
          Marketing copy
        </TabsTrigger>
      </TabsList>

      <TabsContent value="basics" className="mt-4 space-y-4">
        <div className="rounded-lg border border-border bg-muted/30 p-3 flex gap-2 text-xs text-muted-foreground">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            These fields define how the plan appears in lists and the public pricing page. Required fields match API validation.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="plan-name">Plan name *</Label>
            <Input
              id="plan-name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Growth Studio"
              autoComplete="off"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="plan-price-display">Price display *</Label>
            <Input
              id="plan-price-display"
              value={form.price_display}
              onChange={(e) => setForm((f) => ({ ...f, price_display: e.target.value }))}
              placeholder="e.g. ₹1,499 or Contact sales"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="plan-period">Period label</Label>
            <Input
              id="plan-period"
              value={form.period_label}
              onChange={(e) => setForm((f) => ({ ...f, period_label: e.target.value }))}
              placeholder="/month"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="plan-sort">Sort order</Label>
            <Input
              id="plan-sort"
              type="number"
              min={0}
              value={form.sort_order}
              onChange={(e) => setForm((f) => ({ ...f, sort_order: parseInt(e.target.value, 10) || 0 }))}
            />
            <p className="text-xs text-muted-foreground">Lower numbers appear first when sorting by catalog order.</p>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="plan-desc">Short description *</Label>
          <Textarea
            id="plan-desc"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="One or two sentences for cards and pricing tables."
            rows={4}
            className="resize-y min-h-[88px]"
          />
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border p-4 gap-4">
          <div>
            <Label>Featured plan</Label>
            <p className="text-xs text-muted-foreground">Highlights this tier with a Popular badge.</p>
          </div>
          <Switch checked={form.is_featured} onCheckedChange={(v) => setForm((f) => ({ ...f, is_featured: v }))} />
        </div>
      </TabsContent>

      <TabsContent value="billing" className="mt-4 space-y-4">
        <div className="rounded-lg border border-border bg-muted/30 p-3 flex gap-2 text-xs text-muted-foreground">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            Amounts are stored in paise (₹1 = 100). Leave monthly empty for enterprise / manual billing. Limits enforce caps after checkout.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="plan-monthly-paise">Monthly charge (paise)</Label>
            <Input
              id="plan-monthly-paise"
              type="number"
              min={100}
              inputMode="numeric"
              value={form.amount_paise}
              onChange={(e) => setForm((f) => ({ ...f, amount_paise: e.target.value }))}
              placeholder="149900"
            />
            <p className="text-xs text-muted-foreground">
              Live INR: <span className="font-medium text-foreground">{formatInrFromPaise(form.amount_paise ? parseInt(form.amount_paise, 10) : null)}</span>
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="plan-yearly-paise">Yearly total (paise)</Label>
            <Input
              id="plan-yearly-paise"
              type="number"
              min={100}
              inputMode="numeric"
              value={form.yearly_amount_paise}
              onChange={(e) => setForm((f) => ({ ...f, yearly_amount_paise: e.target.value }))}
              placeholder="Optional — annual Razorpay total"
            />
            <p className="text-xs text-muted-foreground">
              INR: <span className="font-medium text-foreground">{formatInrFromPaise(form.yearly_amount_paise ? parseInt(form.yearly_amount_paise, 10) : null)}</span>
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="plan-duration">Billing cycle (days)</Label>
            <Input
              id="plan-duration"
              type="number"
              min={1}
              max={3650}
              inputMode="numeric"
              value={form.duration_days}
              onChange={(e) => setForm((f) => ({ ...f, duration_days: e.target.value }))}
              placeholder="30"
            />
            <p className="text-xs text-muted-foreground">Default subscription term (30 = monthly, 365 = annual).</p>
          </div>
        </div>
        <Separator />
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Platform limits</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="plan-max-m">Max members</Label>
            <Input
              id="plan-max-m"
              type="number"
              min={1}
              inputMode="numeric"
              value={form.max_members}
              onChange={(e) => setForm((f) => ({ ...f, max_members: e.target.value }))}
              placeholder="Unlimited if empty"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="plan-max-t">Max trainers</Label>
            <Input
              id="plan-max-t"
              type="number"
              min={1}
              inputMode="numeric"
              value={form.max_trainers}
              onChange={(e) => setForm((f) => ({ ...f, max_trainers: e.target.value }))}
              placeholder="Unlimited if empty"
            />
          </div>
        </div>
      </TabsContent>

      <TabsContent value="marketing" className="mt-4 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="plan-annual-display">Annual savings line</Label>
          <Input
            id="plan-annual-display"
            value={form.annual_display}
            onChange={(e) => setForm((f) => ({ ...f, annual_display: e.target.value }))}
            placeholder="e.g. ₹14,990/year (save 17%)"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="plan-annual-alt">Annual billing footnote</Label>
          <Input
            id="plan-annual-alt"
            value={form.annual_display_alt}
            onChange={(e) => setForm((f) => ({ ...f, annual_display_alt: e.target.value }))}
            placeholder="e.g. Billed annually as ₹14,990"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="plan-cta">Checkout / CTA label</Label>
          <Input
            id="plan-cta"
            value={form.cta_label}
            onChange={(e) => setForm((f) => ({ ...f, cta_label: e.target.value }))}
            placeholder="e.g. Start with Growth Studio"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label>Feature bullets</Label>
            <Button type="button" variant="ghost" size="sm" onClick={addFeature}>
              <Plus className="w-4 h-4 mr-1" /> Add line
            </Button>
          </div>
          <div className="space-y-2">
            {form.features.map((feat, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  value={feat}
                  onChange={(e) => setFeature(i, e.target.value)}
                  placeholder={`Benefit ${i + 1}`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  onClick={() => removeFeature(i)}
                  disabled={form.features.length <= 1}
                >
                  <Trash2 className="w-4 h-4 text-muted-foreground" />
                </Button>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">At least one non-empty line is required; empty rows are ignored on save.</p>
        </div>
      </TabsContent>
    </Tabs>
  );

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-2" aria-label="Breadcrumb">
              <Link to="/dashboard/subscriptions" className="hover:text-foreground transition-colors">
                Subscriptions
              </Link>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <span className="text-foreground font-medium">Plans & catalog</span>
            </nav>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">Plans & catalog</h2>
            <p className="text-muted-foreground text-sm mt-1">
              Create and edit tiers for the marketing site, Razorpay checkout, and platform limits. All fields persist to MongoDB.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={exportCsv} disabled={loading || filtered.length === 0}>
              <Download className="w-4 h-4 mr-2" /> Export
            </Button>
            <Button onClick={openCreate} className="gradient-primary border-0 text-primary-foreground shrink-0">
              <Plus className="w-4 h-4 mr-2" /> Add plan
            </Button>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
          <div className="flex-1 min-w-0">
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search plans (name, price, description, features)..." className="bg-card" />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={featuredFilter} onValueChange={(v) => setFeaturedFilter(v as FeaturedFilter)}>
              <SelectTrigger className="w-full sm:w-[160px] bg-card"><SelectValue placeholder="Featured" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="standard">Standard</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <SelectTrigger className="w-full sm:w-[170px] bg-card"><SelectValue placeholder="Sort" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="sort_order">Sort order</SelectItem>
                <SelectItem value="name">Name (A–Z)</SelectItem>
                <SelectItem value="price">Price (low → high)</SelectItem>
              </SelectContent>
            </Select>
            <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v) as PageSize)}>
              <SelectTrigger className="w-full sm:w-[140px] bg-card"><SelectValue placeholder="Page size" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="9">9 / page</SelectItem>
                <SelectItem value="12">12 / page</SelectItem>
                <SelectItem value="24">24 / page</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground bg-card border border-border rounded-xl">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading plans…
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-12 text-center text-muted-foreground">
            <CreditCard className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="font-medium">No plans found</p>
            <p className="text-sm mt-1">Try adjusting your search/filters or add a new plan.</p>
            <Button onClick={openCreate} variant="outline" className="mt-4">
              <Plus className="w-4 h-4 mr-2" /> Add plan
            </Button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {paged.map((p) => (
              <div
                key={p.id}
                className="bg-card border border-border rounded-xl p-5 shadow-card hover:shadow-elevated transition-all flex flex-col"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <CreditCard className="w-5 h-5 text-primary shrink-0" />
                    <span className="font-display font-semibold text-foreground truncate">{p.name}</span>
                    {p.is_featured && (
                      <Badge className="gradient-primary border-0 text-primary-foreground text-[10px] shrink-0">
                        <Star className="w-3 h-3 mr-0.5" /> Popular
                      </Badge>
                    )}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEdit(p)}>
                        <Pencil className="w-4 h-4 mr-2" /> Edit plan
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => duplicatePlan(p)}>
                        <Copy className="w-4 h-4 mr-2" /> Duplicate
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => openDelete(p)}
                      >
                        <Trash2 className="w-4 h-4 mr-2" /> Delete plan
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <p className="text-2xl font-bold text-primary mb-1">
                  {p.price_display}
                  <span className="text-sm font-normal text-muted-foreground">{p.period_label}</span>
                </p>
                {p.amount_paise != null && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <IndianRupee className="w-3 h-3" /> {(p.amount_paise / 100).toLocaleString('en-IN')}/mo (Razorpay)
                  </p>
                )}
                <p className="text-sm text-muted-foreground line-clamp-2 mt-2">{p.description}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {p.duration_days != null && p.duration_days !== 30 && (
                    <Badge variant="secondary" className="text-[10px] font-normal">
                      {p.duration_days}d cycle
                    </Badge>
                  )}
                  {p.max_members != null && (
                    <Badge variant="outline" className="text-[10px] font-normal">
                      ≤{p.max_members} members
                    </Badge>
                  )}
                  {p.max_trainers != null && (
                    <Badge variant="outline" className="text-[10px] font-normal">
                      ≤{p.max_trainers} trainers
                    </Badge>
                  )}
                </div>
                <ul className="mt-3 space-y-1 text-xs text-muted-foreground flex-1">
                  {(p.features ?? []).slice(0, 4).map((f, i) => (
                    <li key={i}>• {f}</li>
                  ))}
                  {(p.features?.length ?? 0) > 4 && (
                    <li className="text-muted-foreground/80">+{(p.features?.length ?? 0) - 4} more</li>
                  )}
                </ul>
                <div className="mt-4 pt-3 border-t border-border flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(p)}>
                    <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => duplicatePlan(p)}>
                    <Copy className="w-3.5 h-3.5 mr-1" /> Copy
                  </Button>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => openDelete(p)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && filtered.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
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

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className="sm:max-w-3xl max-h-[92vh] flex flex-col p-0 gap-0 overflow-hidden">
            <DialogHeader className="px-6 pt-6 pb-2 text-left">
              <DialogTitle>Add plan</DialogTitle>
              <DialogDescription>Create a catalog tier. Values sync to the API and appear on marketing pages after save.</DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[min(58vh,560px)] px-6">
              <div className="pr-4 pb-4">
                <PlanFormFields />
              </div>
            </ScrollArea>
            <DialogFooter className="px-6 py-4 border-t border-border bg-muted/20 sm:justify-end gap-2">
              <Button variant="outline" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create plan'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="sm:max-w-3xl max-h-[92vh] flex flex-col p-0 gap-0 overflow-hidden">
            <DialogHeader className="px-6 pt-6 pb-2 text-left">
              <DialogTitle>Edit plan</DialogTitle>
              <DialogDescription>{selected ? `Update "${selected.name}" — changes apply immediately after save.` : ''}</DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[min(58vh,560px)] px-6">
              <div className="pr-4 pb-4">
                <PlanFormFields />
              </div>
            </ScrollArea>
            <DialogFooter className="px-6 py-4 border-t border-border bg-muted/20 sm:justify-end gap-2">
              <Button variant="outline" onClick={() => setEditOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleUpdate} disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save changes'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete plan</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete &quot;{selected?.name}&quot;? This will remove it from the Pricing page and cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete plan'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
