import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Headphones, Loader2, MessageSquare, Pencil, CheckCircle, MoreHorizontal,
  Eye, Copy, Clock, CheckCircle2, AlertCircle, Download, Search,
} from 'lucide-react';
import { ticketService, type Ticket } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

const statusColors: Record<string, string> = {
  open: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
  in_progress: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30',
  verified: 'bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/30',
  solved: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30',
};

export default function SupportTickets() {
  const { user } = useAuth();
  const canAdminUpdate = user?.role === 'master_admin' || user?.role === 'gym_admin';
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [status, setStatus] = useState('open');
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterSource, setFilterSource] = useState<string>('all');
  const [filterHasNotes, setFilterHasNotes] = useState<'all' | 'notes' | 'no_notes'>('all');
  const [sort, setSort] = useState<
    'newest' | 'oldest' | 'priority' | 'status' | 'subject_az' | 'subject_za'
  >('newest');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 20 | 50>(10);
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();

  const categories = useMemo(() => {
    const set = new Set<string>();
    tickets.forEach((t) => t.category && set.add(String(t.category)));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [tickets]);

  const priorities = useMemo(() => {
    const set = new Set<string>();
    tickets.forEach((t: any) => t.priority && set.add(String(t.priority)));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [tickets]);

  const sources = useMemo(() => {
    const set = new Set<string>();
    tickets.forEach((t: any) => t.source && set.add(String(t.source)));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [tickets]);

  const loadTickets = () => {
    setLoading(true);
    ticketService.list().then((res) => setTickets(res.data)).catch(() => setTickets([])).finally(() => setLoading(false));
  };

  useEffect(() => { loadTickets(); }, []);

  const openDetail = (t: Ticket) => {
    setSelected(t);
    setStatus(t.status);
    setAdminNotes(t.admin_notes || '');
    setDetailOpen(true);
  };

  const handleSave = () => {
    if (!selected) return;
    setSaving(true);
    ticketService.update(selected.id, { status, admin_notes: adminNotes })
      .then(() => {
        toast({ title: 'Ticket updated' });
        setDetailOpen(false);
        setSelected(null);
        loadTickets();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setSaving(false));
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list: (Ticket & any)[] = tickets as any;

    if (filterStatus !== 'all') list = list.filter((t) => t.status === filterStatus);
    if (filterCategory !== 'all') list = list.filter((t) => (t.category || 'general') === filterCategory);
    if (filterPriority !== 'all') list = list.filter((t) => (t.priority || 'medium') === filterPriority);
    if (filterSource !== 'all') list = list.filter((t) => (t.source || 'support_popup') === filterSource);
    if (filterHasNotes !== 'all') {
      list = list.filter((t) => {
        const has = Boolean(String(t.admin_notes || '').trim());
        return filterHasNotes === 'notes' ? has : !has;
      });
    }

    if (q) {
      list = list.filter((t) => {
        const hay = `${t.subject || ''} ${t.email || ''} ${t.name || ''} ${t.category || ''} ${t.message || ''} ${t.phone || ''} ${t.company || ''} ${t.gym_name || ''}`.toLowerCase();
        return hay.includes(q);
      });
    }

    const prioRank: Record<string, number> = { urgent: 4, high: 3, medium: 2, low: 1 };
    const statusRank: Record<string, number> = { open: 1, in_progress: 2, verified: 3, solved: 4 };
    const byCreated = (t: any) => (t.created_at ? new Date(t.created_at).getTime() : 0);

    if (sort === 'oldest') return [...list].sort((a, b) => byCreated(a) - byCreated(b));
    if (sort === 'priority') return [...list].sort((a, b) => (prioRank[b.priority || 'medium'] || 0) - (prioRank[a.priority || 'medium'] || 0));
    if (sort === 'status') return [...list].sort((a, b) => (statusRank[a.status] || 0) - (statusRank[b.status] || 0));
    if (sort === 'subject_az') return [...list].sort((a, b) => (a.subject || '').localeCompare(b.subject || ''));
    if (sort === 'subject_za') return [...list].sort((a, b) => (b.subject || '').localeCompare(a.subject || ''));
    return [...list].sort((a, b) => byCreated(b) - byCreated(a));
  }, [tickets, searchQuery, filterStatus, filterCategory, filterPriority, filterSource, filterHasNotes, sort]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, filterStatus, filterCategory, filterPriority, filterSource, filterHasNotes, sort, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const exportCsv = () => {
    if (filtered.length === 0) return;
    const esc = (v: unknown) => `"${String(v ?? '').split('"').join('""')}"`;
    const rows = filtered.map((t: any) => ({
      id: t.id,
      subject: t.subject,
      gym_name: t.gym_name || '',
      user_role: t.user_role || '',
      user_joined: t.user_created_at || '',
      status: t.status,
      category: t.category,
      reason: t.reason || '',
      priority: t.priority || 'medium',
      name: t.name || '',
      email: t.email,
      phone: t.phone || '',
      company: t.company || '',
      source: t.source || '',
      page_url: t.page_url || '',
      created_at: t.created_at,
      solved_at: t.solved_at || '',
      admin_notes: t.admin_notes || '',
    }));
    const header = Object.keys(rows[0]).join(',');
    const csv = [header, ...rows.map((r) => Object.values(r).map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `support-tickets-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatDate = (d: string) => new Date(d).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' });

  const setTicketStatus = (t: Ticket, newStatus: string) => {
    ticketService
      .update(t.id, { status: newStatus })
      .then(() => {
        toast({ title: 'Updated', description: `Ticket marked as ${newStatus.replace('_', ' ')}.` });
        loadTickets();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }));
  };

  const copyTicketInfo = (t: Ticket) => {
    const text = `${t.subject}\nFrom: ${t.name || t.email}\nCategory: ${t.category}\nStatus: ${t.status}\n\n${t.message}`;
    navigator.clipboard.writeText(text).then(() => toast({ title: 'Copied', description: 'Ticket details copied.' }));
  };

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground truncate">Support Tickets</h2>
          <p className="text-muted-foreground text-sm">
            View and manage support requests{user?.role === 'gym_admin' ? ' for your gym' : ''}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={exportCsv} disabled={loading || filtered.length === 0}>
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-2xl font-bold text-foreground font-display">{tickets.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <p className="text-xs text-muted-foreground">Open</p>
          <p className="text-2xl font-bold text-foreground font-display">{tickets.filter((t) => t.status === 'open').length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <p className="text-xs text-muted-foreground">In progress</p>
          <p className="text-2xl font-bold text-foreground font-display">{tickets.filter((t) => t.status === 'in_progress').length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <p className="text-xs text-muted-foreground">Solved</p>
          <p className="text-2xl font-bold text-foreground font-display">{tickets.filter((t) => t.status === 'solved').length}</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground py-8"><Loader2 className="w-5 h-5 animate-spin" /> Loading…</div>
      ) : (
        <div className="bg-card border border-border rounded-xl shadow-card max-w-full">
          <div className="p-4 border-b border-border">
            <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
              <div className="relative max-w-sm flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search subject, name, email, message..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-background w-full"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-full sm:w-[150px] bg-background"><SelectValue placeholder="Status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All status</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in_progress">In progress</SelectItem>
                    <SelectItem value="verified">Verified</SelectItem>
                    <SelectItem value="solved">Solved</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-full sm:w-[170px] bg-background"><SelectValue placeholder="Category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All categories</SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filterPriority} onValueChange={setFilterPriority}>
                  <SelectTrigger className="w-full sm:w-[150px] bg-background"><SelectValue placeholder="Priority" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All priority</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                    {priorities
                      .filter((p) => !['urgent', 'high', 'medium', 'low'].includes(p))
                      .map((p) => (
                        <SelectItem key={p} value={p}>{p}</SelectItem>
                      ))}
                  </SelectContent>
                </Select>

                <Select value={filterSource} onValueChange={setFilterSource}>
                  <SelectTrigger className="w-full sm:w-[170px] bg-background"><SelectValue placeholder="Source" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All sources</SelectItem>
                    {sources.map((s) => (
                      <SelectItem key={s} value={s}>{s.split('_').join(' ')}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filterHasNotes} onValueChange={(v) => setFilterHasNotes(v as any)}>
                  <SelectTrigger className="w-full sm:w-[150px] bg-background"><SelectValue placeholder="Notes" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All notes</SelectItem>
                    <SelectItem value="notes">Has notes</SelectItem>
                    <SelectItem value="no_notes">No notes</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sort} onValueChange={(v) => setSort(v as any)}>
                  <SelectTrigger className="w-full sm:w-[180px] bg-background"><SelectValue placeholder="Sort" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="oldest">Oldest</SelectItem>
                    <SelectItem value="priority">Priority</SelectItem>
                    <SelectItem value="status">Status</SelectItem>
                    <SelectItem value="subject_az">Subject (A–Z)</SelectItem>
                    <SelectItem value="subject_za">Subject (Z–A)</SelectItem>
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

          <div className="overflow-x-auto">
          <Table className="min-w-[1100px]">
            <TableHeader>
              <TableRow>
                <TableHead>Subject</TableHead>
                <TableHead>Gym</TableHead>
                <TableHead>From</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((t: any) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium max-w-[200px] truncate">
                    <div className="flex items-center gap-2"><MessageSquare className="w-4 h-4 text-muted-foreground shrink-0" />{t.subject}</div>
                  </TableCell>
                  <TableCell className="text-muted-foreground max-w-[160px] truncate">
                    {t.gym_name || '—'}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{t.name || t.email}</TableCell>
                  <TableCell><Badge variant="secondary">{t.category}</Badge></TableCell>
                  <TableCell className="text-muted-foreground max-w-[240px] truncate">{t.reason || '—'}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {String(t.priority || 'medium')}
                    </Badge>
                  </TableCell>
                  <TableCell><Badge variant="outline" className={statusColors[t.status] || ''}>{t.status.replace('_', ' ')}</Badge></TableCell>
                  <TableCell className="text-muted-foreground text-sm">{formatDate(t.created_at)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openDetail(t)}>
                          <Eye className="w-4 h-4 mr-2" /> {canAdminUpdate ? 'View & update' : 'View'}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {canAdminUpdate ? (
                          <>
                            <DropdownMenuItem onClick={() => setTicketStatus(t, 'open')} disabled={t.status === 'open'}>
                              <AlertCircle className="w-4 h-4 mr-2" /> Mark open
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setTicketStatus(t, 'in_progress')} disabled={t.status === 'in_progress'}>
                              <Clock className="w-4 h-4 mr-2" /> Mark in progress
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setTicketStatus(t, 'verified')} disabled={t.status === 'verified'}>
                              <CheckCircle className="w-4 h-4 mr-2" /> Mark verified
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setTicketStatus(t, 'solved')} disabled={t.status === 'solved'}>
                              <CheckCircle2 className="w-4 h-4 mr-2" /> Mark solved
                            </DropdownMenuItem>
                          </>
                        ) : null}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => copyTicketInfo(t)}>
                          <Copy className="w-4 h-4 mr-2" /> Copy details
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
          {filtered.length === 0 && (
            <div className="p-8 text-center text-muted-foreground flex flex-col items-center gap-2">
              <Headphones className="w-10 h-10 opacity-50" /> No tickets match the filter.
            </div>
          )}
        </div>
      )}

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

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Ticket details</DialogTitle>
            <DialogDescription>{selected?.subject}</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="rounded-lg bg-muted/50 p-3 text-sm">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge variant="outline" className={statusColors[selected.status] || ''}>{selected.status.replace('_', ' ')}</Badge>
                  <Badge variant="secondary">{selected.category}</Badge>
                  <Badge variant="outline" className="capitalize">{String((selected as any).priority || 'medium')}</Badge>
                </div>
                {(selected as any).reason && (
                  <p className="text-muted-foreground text-xs mb-1">Reason: {String((selected as any).reason)}</p>
                )}
                <p className="text-muted-foreground text-xs mb-1">From: {selected.name || '—'} ({selected.email})</p>
                {((selected as any).phone || (selected as any).preferred_contact) && (
                  <p className="text-muted-foreground text-xs mb-1">
                    Contact: {(selected as any).phone ? String((selected as any).phone) : '—'} • Preferred: {String((selected as any).preferred_contact || 'email')}
                  </p>
                )}
                {((selected as any).user_role || (selected as any).user_created_at || (selected as any).gym_name) && (
                  <p className="text-muted-foreground text-xs mb-1">
                    Context: {(selected as any).user_role ? String((selected as any).user_role).replace('_', ' ') : '—'}
                    {(selected as any).gym_name ? ` • Gym: ${String((selected as any).gym_name)}` : ''}
                    {(selected as any).user_created_at ? ` • Joined: ${formatDate(String((selected as any).user_created_at))}` : ''}
                  </p>
                )}
                {((selected as any).company || (selected as any).gym_name) && (
                  <p className="text-muted-foreground text-xs mb-1">
                    Company/Gym: {String((selected as any).company || (selected as any).gym_name || '—')}
                  </p>
                )}
                <p className="text-muted-foreground text-xs mb-2">
                  Created: {formatDate(selected.created_at)}
                  {selected.solved_at ? ` • Solved: ${formatDate(selected.solved_at)}` : ''}
                </p>
                <p className="text-foreground whitespace-pre-wrap">{selected.message}</p>
                {(selected as any).page_url && (
                  <p className="text-muted-foreground text-xs mt-2 break-all">Page: {String((selected as any).page_url)}</p>
                )}
              </div>
              {canAdminUpdate ? (
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="in_progress">In progress</SelectItem>
                      <SelectItem value="verified">Verified</SelectItem>
                      <SelectItem value="solved">Solved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              ) : null}
              {canAdminUpdate ? (
                <div className="space-y-2">
                  <Label>Admin notes (internal)</Label>
                  <Textarea value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} placeholder="Internal notes, resolution summary…" rows={3} className="resize-none" />
                </div>
              ) : null}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailOpen(false)}>Cancel</Button>
            {canAdminUpdate ? (
              <Button onClick={handleSave} disabled={saving} className="gradient-primary border-0 text-primary-foreground">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CheckCircle className="w-4 h-4 mr-1" /> Update</>}
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </DashboardLayout>
  );
}
