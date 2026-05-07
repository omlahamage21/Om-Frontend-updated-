import { useEffect, useMemo, useState, type FormEvent } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { memberService, membershipService } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import { Download, Eye, Loader2, Plus, Search } from 'lucide-react';

type Membership = {
  id: string;
  member_id: string;
  plan_name: string;
  price: number;
  billing_period?: string | null;
  start_date?: string | null;
  end_date?: string | null;
};

type MemberLite = { id: string; name: string; email?: string | null };

const formatMoney = (amount: number) => {
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
  } catch {
    return `₹${amount}`;
  }
};

export default function Memberships() {
  const { toast } = useToast();
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [members, setMembers] = useState<MemberLite[]>([]);
  const [loading, setLoading] = useState(true);

  // Controls
  const [search, setSearch] = useState('');
  const [periodFilter, setPeriodFilter] = useState<'all' | 'monthly' | 'quarterly' | 'yearly'>('all');
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'ended'>('all');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'price_high' | 'price_low' | 'member_az' | 'plan_az'>('newest');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 20 | 50>(10);

  // Dialogs
  const [createOpen, setCreateOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [selected, setSelected] = useState<(Membership & { member_name?: string; member_email?: string | null }) | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [createForm, setCreateForm] = useState<{
    member_id: string;
    plan_name: string;
    price: string;
    billing_period: 'monthly' | 'quarterly' | 'yearly';
  }>({
    member_id: '',
    plan_name: '',
    price: '',
    billing_period: 'monthly',
  });

  const load = async () => {
    setLoading(true);
    try {
      const [mRes, msRes] = await Promise.all([memberService.list(), membershipService.list()]);
      setMembers(mRes.data ?? []);
      setMemberships(msRes.data ?? []);
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
      setMembers([]);
      setMemberships([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const memberMap = useMemo(() => {
    const map = new Map<string, MemberLite>();
    members.forEach((m) => map.set(String(m.id), m));
    return map;
  }, [members]);

  const rows = useMemo(() => {
    return memberships.map((ms) => {
      const m = memberMap.get(String(ms.member_id));
      return {
        ...ms,
        member_name: m?.name || 'Member',
        member_email: m?.email ?? null,
      };
    });
  }, [memberships, memberMap]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = rows;
    if (q) {
      list = list.filter((ms) =>
        `${ms.member_name} ${ms.member_email || ''} ${ms.plan_name} ${ms.billing_period || ''}`.toLowerCase().includes(q)
      );
    }
    if (periodFilter !== 'all') list = list.filter((ms) => (ms.billing_period || 'monthly') === periodFilter);
    if (activeFilter !== 'all') {
      list = list.filter((ms) => (activeFilter === 'active' ? !ms.end_date : Boolean(ms.end_date)));
    }

    const byStart = (ms: (typeof list)[number]) => (ms.start_date ? new Date(ms.start_date).getTime() : 0);
    if (sort === 'oldest') return [...list].sort((a, b) => byStart(a) - byStart(b));
    if (sort === 'price_high') return [...list].sort((a, b) => (b.price || 0) - (a.price || 0));
    if (sort === 'price_low') return [...list].sort((a, b) => (a.price || 0) - (b.price || 0));
    if (sort === 'member_az') return [...list].sort((a, b) => (a.member_name || '').localeCompare(b.member_name || ''));
    if (sort === 'plan_az') return [...list].sort((a, b) => (a.plan_name || '').localeCompare(b.plan_name || ''));
    return [...list].sort((a, b) => byStart(b) - byStart(a));
  }, [rows, search, periodFilter, activeFilter, sort]);

  useEffect(() => {
    setPage(1);
  }, [search, periodFilter, activeFilter, sort, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const exportCsv = () => {
    const data = filtered.map((ms) => ({
      id: ms.id,
      member: ms.member_name,
      email: ms.member_email ?? '',
      plan_name: ms.plan_name,
      price: ms.price,
      billing_period: ms.billing_period ?? 'monthly',
      start_date: ms.start_date ?? '',
      end_date: ms.end_date ?? '',
    }));
    const header = Object.keys(data[0] || { id: '' }).join(',');
    const esc = (v: unknown) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const lines = data.map((r) => Object.values(r).map(esc).join(','));
    const csv = [header, ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `memberships-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openView = (ms: (typeof filtered)[number]) => {
    setSelected(ms);
    setViewOpen(true);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!createForm.member_id) {
      toast({ title: 'Validation', description: 'Select a member', variant: 'destructive' });
      return;
    }
    if (!createForm.plan_name.trim()) {
      toast({ title: 'Validation', description: 'Plan name is required', variant: 'destructive' });
      return;
    }
    const price = Number(createForm.price);
    if (!Number.isFinite(price) || price <= 0) {
      toast({ title: 'Validation', description: 'Enter a valid price', variant: 'destructive' });
      return;
    }

    setSubmitting(true);
    try {
      await membershipService.create({
        member_id: createForm.member_id,
        plan_name: createForm.plan_name.trim(),
        price,
        billing_period: createForm.billing_period,
      });
      toast({ title: 'Success', description: 'Membership created.' });
      setCreateOpen(false);
      setCreateForm({ member_id: '', plan_name: '', price: '', billing_period: 'monthly' });
      load();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">Memberships</h2>
          <p className="text-muted-foreground text-sm">Manage member memberships</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={exportCsv} disabled={loading || filtered.length === 0}>
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
          <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> Create membership
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-card">
        <div className="p-4 border-b border-border">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search member, email, plan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-background w-full"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={activeFilter} onValueChange={(v) => setActiveFilter(v as any)}>
                <SelectTrigger className="w-full sm:w-[150px] bg-background"><SelectValue placeholder="State" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="ended">Ended</SelectItem>
                </SelectContent>
              </Select>
              <Select value={periodFilter} onValueChange={(v) => setPeriodFilter(v as any)}>
                <SelectTrigger className="w-full sm:w-[160px] bg-background"><SelectValue placeholder="Billing" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All periods</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(v) => setSort(v as any)}>
                <SelectTrigger className="w-full sm:w-[190px] bg-background"><SelectValue placeholder="Sort" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="oldest">Oldest</SelectItem>
                  <SelectItem value="price_high">Price (high → low)</SelectItem>
                  <SelectItem value="price_low">Price (low → high)</SelectItem>
                  <SelectItem value="member_az">Member (A–Z)</SelectItem>
                  <SelectItem value="plan_az">Plan (A–Z)</SelectItem>
                </SelectContent>
              </Select>
              <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v) as 10 | 20 | 50)}>
                <SelectTrigger className="w-full sm:w-[140px] bg-background"><SelectValue placeholder="Page size" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10 / page</SelectItem>
                  <SelectItem value="20">20 / page</SelectItem>
                  <SelectItem value="50">50 / page</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-8 flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-[860px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Billing</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Start</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paged.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-10">
                      No memberships found.
                    </TableCell>
                  </TableRow>
                ) : (
                  paged.map((ms) => (
                    <TableRow key={ms.id}>
                      <TableCell className="font-medium text-foreground">
                        <div className="flex flex-col">
                          <span>{ms.member_name}</span>
                          <span className="text-xs text-muted-foreground">{ms.member_email ?? ''}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-foreground">{ms.plan_name}</TableCell>
                      <TableCell className="font-semibold">{formatMoney(ms.price)}</TableCell>
                      <TableCell className="text-muted-foreground">{ms.billing_period || 'monthly'}</TableCell>
                      <TableCell>
                        <Badge variant={!ms.end_date ? 'default' : 'secondary'} className={!ms.end_date ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                          {!ms.end_date ? 'active' : 'ended'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {ms.start_date ? new Date(ms.start_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => openView(ms)}>
                          <Eye className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {!loading && filtered.length > 0 && (
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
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
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create membership</DialogTitle>
            <DialogDescription>Assign a plan to a member (creates a membership record).</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label>Member</Label>
              <Select value={createForm.member_id || 'none'} onValueChange={(v) => setCreateForm((f) => ({ ...f, member_id: v === 'none' ? '' : v }))}>
                <SelectTrigger><SelectValue placeholder="Select member" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Select member…</SelectItem>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Plan name</Label>
              <Input value={createForm.plan_name} onChange={(e) => setCreateForm((f) => ({ ...f, plan_name: e.target.value }))} placeholder="Monthly Basic" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Price</Label>
                <Input value={createForm.price} onChange={(e) => setCreateForm((f) => ({ ...f, price: e.target.value }))} placeholder="1500" inputMode="decimal" />
              </div>
              <div className="space-y-2">
                <Label>Billing period</Label>
                <Select value={createForm.billing_period} onValueChange={(v) => setCreateForm((f) => ({ ...f, billing_period: v as any }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)} disabled={submitting}>Cancel</Button>
              <Button type="submit" disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Membership details</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Member</span>
                <span className="font-medium text-foreground text-right">{selected.member_name}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Plan</span>
                <span className="text-right">{selected.plan_name}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Price</span>
                <span className="font-medium">{formatMoney(selected.price)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Billing period</span>
                <span className="text-right">{selected.billing_period || 'monthly'}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Start</span>
                <span className="text-right">{selected.start_date ? new Date(selected.start_date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">End</span>
                <span className="text-right">{selected.end_date ? new Date(selected.end_date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Membership ID</span>
                <span className="font-mono text-xs truncate max-w-[240px]" title={selected.id}>{selected.id}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
