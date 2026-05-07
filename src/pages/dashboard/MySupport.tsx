import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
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
import { Loader2, Plus, Search, LifeBuoy, Eye } from 'lucide-react';
import { ticketService, type Ticket } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

const CATEGORY_OPTIONS = [
  { value: 'technical', label: 'Technical issue' },
  { value: 'account', label: 'Account & login' },
  { value: 'billing', label: 'Billing & payments' },
  { value: 'feature', label: 'Feature request' },
  { value: 'general', label: 'General' },
  { value: 'other', label: 'Other' },
];

const REASONS_BY_CATEGORY: Record<string, string[]> = {
  technical: [
    'App crash / blank screen',
    'Unable to load dashboard',
    'Map / location not working',
    'Upload not working',
    'Performance issue',
    'Other technical issue',
  ],
  account: [
    'Login blocked / expired access',
    'OTP not received',
    'Profile update issue',
    'Role / permissions issue',
    'Other account issue',
  ],
  billing: [
    'Payment failed',
    'Refund request',
    'Invoice required',
    'Wrong amount charged',
    'Other billing issue',
  ],
  feature: [
    'New feature request',
    'UI improvement suggestion',
    'Reports request',
    'Other feature request',
  ],
  general: ['General question', 'How-to', 'Feedback', 'Other'],
  other: ['Other'],
};

export default function MySupport() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState<Ticket[]>([]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'in_progress' | 'verified' | 'solved'>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 20 | 50>(10);

  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    subject: '',
    category: 'technical',
    reason: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
    preferred_contact: 'email' as 'email' | 'phone' | 'whatsapp',
    message: '',
  });

  const load = () => {
    setLoading(true);
    ticketService
      .list()
      .then((res) => setTickets(res.data ?? []))
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, pageSize]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = tickets;
    if (statusFilter !== 'all') list = list.filter((t) => t.status === statusFilter);
    if (q) {
      list = list.filter((t) => {
        const hay = `${t.subject} ${t.category} ${t.reason || ''} ${t.message}`.toLowerCase();
        return hay.includes(q);
      });
    }
    return list;
  }, [tickets, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const formatDate = (d: string) =>
    new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

  const openDetail = (t: Ticket) => {
    setSelected(t);
    setDetailOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const pageUrl = typeof window !== 'undefined' ? window.location.href : undefined;
      await ticketService.create({
        subject: form.subject,
        category: form.category,
        reason: form.reason || null,
        priority: form.priority,
        preferred_contact: form.preferred_contact,
        message: form.message,
        // backend will prefer authenticated user profile fields, but keep these for optional-auth compatibility
        email: user?.email || 'unknown@example.com',
        name: user?.name || undefined,
        phone: user?.phone || undefined,
        page_url: pageUrl,
      });
      toast({ title: 'Ticket created', description: 'Your gym admin will review and respond.' });
      setCreateOpen(false);
      setForm({ subject: '', category: 'technical', reason: '', priority: 'medium', preferred_contact: 'email', message: '' });
      load();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const reasons = REASONS_BY_CATEGORY[form.category] || [];

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground truncate">Support</h2>
            <p className="text-muted-foreground text-sm">
              Create a ticket and track updates. Your ticket is visible to your gym admin and platform admin.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => setCreateOpen(true)} className="gradient-primary border-0 text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" /> New ticket
            </Button>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl shadow-card max-w-full">
          <div className="p-4 border-b border-border">
            <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
              <div className="relative max-w-sm flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search subject, reason, message…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 bg-background w-full"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
                  <SelectTrigger className="w-full sm:w-[160px] bg-background"><SelectValue placeholder="Status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All status</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in_progress">In progress</SelectItem>
                    <SelectItem value="verified">Verified</SelectItem>
                    <SelectItem value="solved">Solved</SelectItem>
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
            <div className="flex items-center gap-2 text-muted-foreground py-8 px-4">
              <Loader2 className="w-5 h-5 animate-spin" /> Loading…
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table className="min-w-[860px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paged.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                        <div className="flex flex-col items-center gap-2">
                          <LifeBuoy className="w-10 h-10 opacity-50" />
                          No tickets yet. Create one if you need help.
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paged.map((t) => (
                      <TableRow key={t.id}>
                        <TableCell className="font-medium max-w-[240px] truncate">{t.subject}</TableCell>
                        <TableCell><Badge variant="secondary">{t.category}</Badge></TableCell>
                        <TableCell className="text-muted-foreground max-w-[280px] truncate">{t.reason || '—'}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">{t.status.split('_').join(' ')}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">{formatDate(t.created_at)}</TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" variant="outline" onClick={() => openDetail(t)}>
                            <Eye className="w-4 h-4 mr-2" /> View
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
          <DialogContent className="sm:max-w-xl max-h-[85vh] p-0 overflow-hidden flex flex-col">
            <DialogHeader className="px-6 pt-6 pb-4 border-b border-border shrink-0">
              <DialogTitle>Create support ticket</DialogTitle>
            </DialogHeader>
            <form onSubmit={submit} className="flex-1 min-h-0 flex flex-col">
              <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-4">
                <div>
                  <Label>Subject</Label>
                  <Input value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} className="mt-1" required />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Category</Label>
                    <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v, reason: '' }))}>
                      <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {CATEGORY_OPTIONS.map((c) => (
                          <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Priority</Label>
                    <Select value={form.priority} onValueChange={(v) => setForm((f) => ({ ...f, priority: v as any }))}>
                      <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Reason</Label>
                    <Select value={form.reason} onValueChange={(v) => setForm((f) => ({ ...f, reason: v }))}>
                      <SelectTrigger className="mt-1"><SelectValue placeholder="Select a reason" /></SelectTrigger>
                      <SelectContent>
                        {reasons.map((r) => (
                          <SelectItem key={r} value={r}>{r}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Preferred contact</Label>
                    <Select value={form.preferred_contact} onValueChange={(v) => setForm((f) => ({ ...f, preferred_contact: v as any }))}>
                      <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="email">Email</SelectItem>
                        <SelectItem value="phone">Phone</SelectItem>
                        <SelectItem value="whatsapp">WhatsApp</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label>Message</Label>
                  <Textarea value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} className="mt-1 min-h-[140px] bg-background" required />
                  <p className="text-xs text-muted-foreground mt-2">
                    Include steps to reproduce, screenshots description, and what you expected vs what happened.
                  </p>
                </div>
              </div>
              <DialogFooter>
                <div className="px-6 py-4 border-t border-border bg-muted/20 w-full flex items-center justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setCreateOpen(false)} disabled={submitting}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create ticket'}
                  </Button>
                </div>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
          <DialogContent className="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>Ticket</DialogTitle>
            </DialogHeader>
            {selected && (
              <div className="space-y-3 text-sm">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">{selected.category}</Badge>
                  <Badge variant="outline">{(selected.reason || '—')}</Badge>
                  <Badge variant="outline" className="capitalize">{selected.status.split('_').join(' ')}</Badge>
                </div>
                <div className="font-medium text-foreground">{selected.subject}</div>
                <div className="text-xs text-muted-foreground">Created {formatDate(selected.created_at)}</div>
                <div className="rounded-lg border border-border bg-muted/20 p-3 whitespace-pre-wrap">{selected.message}</div>
                {selected.admin_notes ? (
                  <div className="rounded-lg border border-border bg-muted/20 p-3">
                    <div className="text-xs text-muted-foreground mb-1">Admin note</div>
                    <div className="whitespace-pre-wrap">{selected.admin_notes}</div>
                  </div>
                ) : null}
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setDetailOpen(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

