import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { operationsService, type Announcement } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import { Bell, Download, Eye, Loader2, Plus, Search, Trash2 } from 'lucide-react';

export default function Announcements() {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'draft' | 'published'>('all');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'title_az'>('newest');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 20 | 50>(10);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<Announcement[]>([]);
  const [total, setTotal] = useState(0);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [selected, setSelected] = useState<Announcement | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState<{
    title: string;
    body: string;
    audience: string[];
    status: 'draft' | 'published';
  }>({ title: '', body: '', audience: ['public'], status: 'draft' });

  const offset = (page - 1) * pageSize;

  const load = async () => {
    setLoading(true);
    try {
      const res = await operationsService.announcements.list({
        q: search.trim() || undefined,
        status: status === 'all' ? undefined : status,
        limit: pageSize,
        offset,
      });
      const data = res.data;
      let next = data.items ?? [];
      if (sort === 'oldest') next = [...next].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      if (sort === 'title_az') next = [...next].sort((a, b) => a.title.localeCompare(b.title));
      setItems(next);
      setTotal(data.total ?? 0);
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset, pageSize, sort]);

  useEffect(() => {
    setPage(1);
  }, [search, status, sort, pageSize]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const exportCsv = () => {
    if (items.length === 0) return;
    const esc = (v: unknown) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const rows = items.map((a) => ({
      id: a.id,
      title: a.title,
      status: a.status,
      audience: (a.audience || []).join('|'),
      published_at: a.published_at || '',
      created_at: a.created_at,
      updated_at: a.updated_at,
    }));
    const header = Object.keys(rows[0]).join(',');
    const csv = [header, ...rows.map((r) => Object.values(r).map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `announcements-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openView = (a: Announcement) => {
    setSelected(a);
    setViewOpen(true);
  };
  const openEdit = (a: Announcement) => {
    setSelected(a);
    setForm({ title: a.title, body: a.body, audience: a.audience || ['public'], status: a.status });
    setEditOpen(true);
  };

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) {
      toast({ title: 'Validation', description: 'Title and body are required', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      await operationsService.announcements.create({
        title: form.title.trim(),
        body: form.body.trim(),
        audience: form.audience,
        status: form.status,
      });
      toast({ title: 'Saved', description: 'Announcement created.' });
      setCreateOpen(false);
      setForm({ title: '', body: '', audience: ['public'], status: 'draft' });
      load();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const onUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    if (!form.title.trim() || !form.body.trim()) {
      toast({ title: 'Validation', description: 'Title and body are required', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      await operationsService.announcements.update(selected.id, {
        title: form.title.trim(),
        body: form.body.trim(),
        audience: form.audience,
        status: form.status,
      });
      toast({ title: 'Updated', description: 'Announcement updated.' });
      setEditOpen(false);
      setSelected(null);
      load();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const onDelete = async (a: Announcement) => {
    const ok = window.confirm(`Delete announcement "${a.title}"? This cannot be undone.`);
    if (!ok) return;
    try {
      await operationsService.announcements.delete(a.id);
      toast({ title: 'Deleted' });
      load();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-2xl font-bold text-foreground">Announcements</h2>
            <Badge variant="secondary">Operations</Badge>
          </div>
          <p className="text-muted-foreground text-sm">Publish in-app announcements and change notices.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={exportCsv} disabled={loading || items.length === 0}>
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
          <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> New announcement
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-card">
        <div className="p-4 border-b border-border">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search announcements..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-background w-full"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                <SelectTrigger className="w-full sm:w-[160px] bg-background"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(v) => setSort(v as any)}>
                <SelectTrigger className="w-full sm:w-[160px] bg-background"><SelectValue placeholder="Sort" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="oldest">Oldest</SelectItem>
                  <SelectItem value="title_az">Title (A–Z)</SelectItem>
                </SelectContent>
              </Select>
              <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v) as any)}>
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
          <Table className="min-w-[900px]">
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Audience</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Published</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-10">
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="w-10 h-10 opacity-50 animate-spin" />
                      Loading…
                    </div>
                  </TableCell>
                </TableRow>
              ) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-10">
                    <div className="flex flex-col items-center gap-2">
                      <Bell className="w-10 h-10 opacity-50" />
                      No announcements found.
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                items.map((a) => (
                <TableRow>
                  <TableCell className="font-medium text-foreground max-w-[340px] truncate">{a.title}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {(a.audience || []).length ? (a.audience || []).join(', ').replaceAll('_', ' ') : 'public'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={a.status === 'published' ? 'default' : 'secondary'} className={a.status === 'published' ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                      {a.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{a.published_at ? new Date(a.published_at).toLocaleDateString('en-IN') : '—'}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openView(a)}><Eye className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => openEdit(a)}><Plus className="w-4 h-4 rotate-45" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => onDelete(a)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {!loading && total > 0 && (
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-sm text-muted-foreground">
            Page <span className="font-medium text-foreground">{page}</span> of{' '}
            <span className="font-medium text-foreground">{totalPages}</span> •{' '}
            <span className="font-medium text-foreground">{total}</span> total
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
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>New announcement</DialogTitle>
            <DialogDescription>Create a new in-app announcement.</DialogDescription>
          </DialogHeader>
          <form onSubmit={onCreate} className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="bg-background" />
            </div>
            <div className="space-y-2">
              <Label>Audience</Label>
              <Select
                value={(form.audience || ['public']).join('|')}
                onValueChange={(v) => setForm((f) => ({ ...f, audience: v.split('|') }))}
              >
                <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="member">Members</SelectItem>
                  <SelectItem value="trainer">Trainers</SelectItem>
                  <SelectItem value="gym_admin">Gym admins</SelectItem>
                  <SelectItem value="master_admin">Master admins</SelectItem>
                  <SelectItem value="member|trainer|gym_admin|master_admin">All logged-in</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">This controls who should see the announcement.</p>
            </div>
            <div className="space-y-2">
              <Label>Body</Label>
              <Textarea value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} rows={8} className="bg-background resize-none" />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v as any }))}>
                <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Publish now</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)} disabled={submitting}>Cancel</Button>
              <Button type="submit" disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit announcement</DialogTitle>
            <DialogDescription>{selected?.title}</DialogDescription>
          </DialogHeader>
          <form onSubmit={onUpdate} className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="bg-background" />
            </div>
            <div className="space-y-2">
              <Label>Audience</Label>
              <Select
                value={(form.audience || ['public']).join('|')}
                onValueChange={(v) => setForm((f) => ({ ...f, audience: v.split('|') }))}
              >
                <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="member">Members</SelectItem>
                  <SelectItem value="trainer">Trainers</SelectItem>
                  <SelectItem value="gym_admin">Gym admins</SelectItem>
                  <SelectItem value="master_admin">Master admins</SelectItem>
                  <SelectItem value="member|trainer|gym_admin|master_admin">All logged-in</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Body</Label>
              <Textarea value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} rows={8} className="bg-background resize-none" />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v as any }))}>
                <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)} disabled={submitting}>Cancel</Button>
              <Button type="submit" disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Announcement</DialogTitle>
            <DialogDescription>{selected?.title}</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div className="flex flex-wrap gap-2">
                <Badge variant={selected.status === 'published' ? 'default' : 'secondary'} className={selected.status === 'published' ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                  {selected.status}
                </Badge>
                <Badge variant="outline">{(selected.audience || ['public']).join(', ').replaceAll('_', ' ')}</Badge>
              </div>
              <div className="rounded-lg bg-muted/40 border border-border p-3 whitespace-pre-wrap">{selected.body}</div>
              <div className="grid sm:grid-cols-2 gap-3 text-xs text-muted-foreground">
                <div>Created: {new Date(selected.created_at).toLocaleString('en-IN')}</div>
                <div>Updated: {new Date(selected.updated_at).toLocaleString('en-IN')}</div>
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

