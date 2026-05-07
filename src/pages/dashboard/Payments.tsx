import { useEffect, useMemo, useState } from 'react';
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
import { memberService, paymentService } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import { Download, Eye, Loader2, Plus, Search } from 'lucide-react';

type Payment = {
  id: string;
  member_id: string;
  amount: number;
  currency?: string | null;
  status?: string | null; // backend: completed
  method?: string | null;
  created_at?: string;
};

type MemberLite = { id: string; name: string; email?: string | null; phone?: string | null };

const currencySymbol = (c?: string | null) => {
  const code = (c || 'USD').toUpperCase();
  if (code === 'INR') return '₹';
  if (code === 'USD') return '$';
  if (code === 'EUR') return '€';
  if (code === 'GBP') return '£';
  return '';
};

const formatMoney = (amount: number, currency?: string | null) => {
  const code = (currency || 'USD').toUpperCase();
  const symbol = currencySymbol(code);
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: code }).format(amount);
  } catch {
    return `${symbol}${amount}`;
  }
};

export default function Payments() {
  const { toast } = useToast();

  const [payments, setPayments] = useState<Payment[]>([]);
  const [members, setMembers] = useState<MemberLite[]>([]);
  const [loading, setLoading] = useState(true);

  // Controls
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'pending' | 'failed'>('all');
  const [methodFilter, setMethodFilter] = useState<'all' | 'cash' | 'upi' | 'card' | 'bank_transfer' | 'other'>('all');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'amount_high' | 'amount_low' | 'member_az'>('newest');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 20 | 50>(10);

  // Dialogs
  const [recordOpen, setRecordOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [selected, setSelected] = useState<(Payment & { member_name?: string; member_email?: string | null }) | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [recordForm, setRecordForm] = useState<{
    member_id: string;
    amount: string;
    currency: 'USD' | 'INR' | 'EUR' | 'GBP';
    method: 'cash' | 'upi' | 'card' | 'bank_transfer' | 'other';
  }>({
    member_id: '',
    amount: '',
    currency: 'INR',
    method: 'upi',
  });

  const load = async () => {
    setLoading(true);
    try {
      const [mRes, pRes] = await Promise.all([memberService.list(), paymentService.history()]);
      setMembers(mRes.data ?? []);
      setPayments(pRes.data ?? []);
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
      setMembers([]);
      setPayments([]);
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
    return payments.map((p) => {
      const m = memberMap.get(String(p.member_id));
      return {
        ...p,
        member_name: m?.name || 'Member',
        member_email: m?.email ?? null,
      };
    });
  }, [payments, memberMap]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = rows;
    if (q) {
      list = list.filter((p) =>
        `${p.member_name} ${p.member_email || ''} ${p.method || ''} ${p.currency || ''} ${p.status || ''}`
          .toLowerCase()
          .includes(q)
      );
    }
    if (statusFilter !== 'all') list = list.filter((p) => (p.status || 'completed') === statusFilter);
    if (methodFilter !== 'all') list = list.filter((p) => (p.method || 'other') === methodFilter);
    if (sort === 'oldest') list = [...list].sort((a, b) => (new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime()));
    else if (sort === 'amount_high') list = [...list].sort((a, b) => (b.amount || 0) - (a.amount || 0));
    else if (sort === 'amount_low') list = [...list].sort((a, b) => (a.amount || 0) - (b.amount || 0));
    else if (sort === 'member_az') list = [...list].sort((a, b) => (a.member_name || '').localeCompare(b.member_name || ''));
    else list = [...list].sort((a, b) => (new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()));
    return list;
  }, [rows, search, statusFilter, methodFilter, sort]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, methodFilter, sort, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const exportCsv = () => {
    const data = filtered.map((p) => ({
      id: p.id,
      member: p.member_name,
      email: p.member_email ?? '',
      amount: p.amount,
      currency: (p.currency || 'USD').toUpperCase(),
      status: p.status || 'completed',
      method: p.method || '',
      created_at: p.created_at ?? '',
    }));
    const header = Object.keys(data[0] || { id: '' }).join(',');
    const esc = (v: unknown) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const lines = data.map((r) => Object.values(r).map(esc).join(','));
    const csv = [header, ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payments-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openView = (p: (typeof filtered)[number]) => {
    setSelected(p);
    setViewOpen(true);
  };

  const handleRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recordForm.member_id) {
      toast({ title: 'Validation', description: 'Select a member', variant: 'destructive' });
      return;
    }
    const amount = Number(recordForm.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast({ title: 'Validation', description: 'Enter a valid amount', variant: 'destructive' });
      return;
    }

    setSubmitting(true);
    try {
      await paymentService.add({
        member_id: recordForm.member_id,
        amount,
        currency: recordForm.currency,
        method: recordForm.method,
      });
      toast({ title: 'Success', description: 'Payment recorded.' });
      setRecordOpen(false);
      setRecordForm({ member_id: '', amount: '', currency: 'INR', method: 'upi' });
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
          <h2 className="font-display text-2xl font-bold text-foreground">Payments</h2>
          <p className="text-muted-foreground text-sm">Track payment history</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={exportCsv} disabled={loading || filtered.length === 0}>
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
          <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => setRecordOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> Record Payment
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-card">
        <div className="p-4 border-b border-border">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search member, method, status..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-background w-full"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
                <SelectTrigger className="w-full sm:w-[160px] bg-background"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={methodFilter} onValueChange={(v) => setMethodFilter(v as any)}>
                <SelectTrigger className="w-full sm:w-[170px] bg-background"><SelectValue placeholder="Method" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All methods</SelectItem>
                  <SelectItem value="upi">UPI</SelectItem>
                  <SelectItem value="card">Card</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="bank_transfer">Bank transfer</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(v) => setSort(v as any)}>
                <SelectTrigger className="w-full sm:w-[190px] bg-background"><SelectValue placeholder="Sort" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="oldest">Oldest</SelectItem>
                  <SelectItem value="amount_high">Amount (high → low)</SelectItem>
                  <SelectItem value="amount_low">Amount (low → high)</SelectItem>
                  <SelectItem value="member_az">Member (A–Z)</SelectItem>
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
            <Table className="min-w-[760px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paged.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                      No payments found.
                    </TableCell>
                  </TableRow>
                ) : (
                  paged.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium text-foreground">
                        <div className="flex flex-col">
                          <span>{p.member_name}</span>
                          <span className="text-xs text-muted-foreground">{p.member_email ?? ''}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-semibold">{formatMoney(p.amount, p.currency)}</TableCell>
                      <TableCell>
                        <Badge className={(p.status || 'completed') === 'completed' ? 'gradient-primary border-0 text-primary-foreground' : ''} variant={(p.status || 'completed') === 'completed' ? 'default' : (p.status || '') === 'failed' ? 'destructive' : 'secondary'}>
                          {p.status || 'completed'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{p.method || '—'}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {p.created_at ? new Date(p.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => openView(p)}>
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

      <Dialog open={recordOpen} onOpenChange={setRecordOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Record payment</DialogTitle>
            <DialogDescription>Add a manual payment entry for a member.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRecord} className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label>Member</Label>
              <Select value={recordForm.member_id || 'none'} onValueChange={(v) => setRecordForm((f) => ({ ...f, member_id: v === 'none' ? '' : v }))}>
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
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Amount</Label>
                <Input
                  value={recordForm.amount}
                  onChange={(e) => setRecordForm((f) => ({ ...f, amount: e.target.value }))}
                  placeholder="0.00"
                  inputMode="decimal"
                />
              </div>
              <div className="space-y-2">
                <Label>Currency</Label>
                <Select value={recordForm.currency} onValueChange={(v) => setRecordForm((f) => ({ ...f, currency: v as any }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INR">INR</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="EUR">EUR</SelectItem>
                    <SelectItem value="GBP">GBP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Method</Label>
              <Select value={recordForm.method} onValueChange={(v) => setRecordForm((f) => ({ ...f, method: v as any }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="upi">UPI</SelectItem>
                  <SelectItem value="card">Card</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="bank_transfer">Bank transfer</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRecordOpen(false)} disabled={submitting}>Cancel</Button>
              <Button type="submit" disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Record'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Payment details</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Member</span>
                <span className="font-medium text-foreground text-right">{selected.member_name}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-medium">{formatMoney(selected.amount, selected.currency)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Status</span>
                <span className="text-right">{selected.status || 'completed'}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Method</span>
                <span className="text-right">{selected.method || '—'}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Created</span>
                <span className="text-right">
                  {selected.created_at ? new Date(selected.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Payment ID</span>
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
