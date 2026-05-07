import { useEffect, useMemo, useState, type FormEvent } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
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
import { inquiryService } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import { Download, Eye, Loader2, Plus, Search } from 'lucide-react';

type Inquiry = {
  id: string;
  gym_id?: string | null;
  name: string;
  email?: string | null;
  message: string;
  created_at: string;
};

const formatDate = (d: string) =>
  new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export default function Inquiries() {
  const { toast } = useToast();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  // controls
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'name_az' | 'name_za'>('newest');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 20 | 50>(10);

  // dialogs
  const [addOpen, setAddOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<{ name: string; email: string; message: string }>({
    name: '',
    email: '',
    message: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await inquiryService.list();
      setInquiries(res.data ?? []);
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
      setInquiries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = inquiries;
    if (q) {
      list = list.filter((i) => {
        const hay = `${i.name || ''} ${i.email || ''} ${i.message || ''}`.toLowerCase();
        return hay.includes(q);
      });
    }

    const byCreated = (i: Inquiry) => (i.created_at ? new Date(i.created_at).getTime() : 0);
    if (sort === 'oldest') return [...list].sort((a, b) => byCreated(a) - byCreated(b));
    if (sort === 'name_az') return [...list].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    if (sort === 'name_za') return [...list].sort((a, b) => (b.name || '').localeCompare(a.name || ''));
    return [...list].sort((a, b) => byCreated(b) - byCreated(a));
  }, [inquiries, search, sort]);

  useEffect(() => {
    setPage(1);
  }, [search, sort, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const exportCsv = () => {
    if (filtered.length === 0) return;
    const esc = (v: unknown) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const rows = filtered.map((i) => ({
      id: i.id,
      name: i.name,
      email: i.email ?? '',
      message: i.message,
      created_at: i.created_at,
      gym_id: i.gym_id ?? '',
    }));
    const header = Object.keys(rows[0]).join(',');
    const csv = [header, ...rows.map((r) => Object.values(r).map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openView = (i: Inquiry) => {
    setSelected(i);
    setViewOpen(true);
  };

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast({ title: 'Validation', description: 'Name is required', variant: 'destructive' });
      return;
    }
    if (!form.message.trim()) {
      toast({ title: 'Validation', description: 'Message is required', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      await inquiryService.add({
        name: form.name.trim(),
        email: form.email.trim() || null,
        message: form.message.trim(),
      });
      toast({ title: 'Saved', description: 'Inquiry added.' });
      setAddOpen(false);
      setForm({ name: '', email: '', message: '' });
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
          <h2 className="font-display text-2xl font-bold text-foreground">Inquiries</h2>
          <p className="text-muted-foreground text-sm">Manage leads and follow-ups</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={exportCsv} disabled={loading || filtered.length === 0}>
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
          <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => setAddOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> Add inquiry
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-card">
        <div className="p-4 border-b border-border">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search name, email, message..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-background w-full"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={sort} onValueChange={(v) => setSort(v as any)}>
                <SelectTrigger className="w-full sm:w-[190px] bg-background">
                  <SelectValue placeholder="Sort" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="oldest">Oldest</SelectItem>
                  <SelectItem value="name_az">Name (A–Z)</SelectItem>
                  <SelectItem value="name_za">Name (Z–A)</SelectItem>
                </SelectContent>
              </Select>
              <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v) as 10 | 20 | 50)}>
                <SelectTrigger className="w-full sm:w-[140px] bg-background">
                  <SelectValue placeholder="Page size" />
                </SelectTrigger>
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
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paged.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-10">
                      No inquiries found.
                    </TableCell>
                  </TableRow>
                ) : (
                  paged.map((inq) => (
                    <TableRow key={inq.id}>
                      <TableCell className="font-medium text-foreground">{inq.name}</TableCell>
                      <TableCell className="text-muted-foreground">{inq.email || '—'}</TableCell>
                      <TableCell className="text-muted-foreground max-w-[360px] truncate">{inq.message}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">{formatDate(inq.created_at)}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => openView(inq)}>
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

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add inquiry</DialogTitle>
            <DialogDescription>Save a new lead/inquiry. (You can also capture from website forms.)</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAdd} className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Full name" />
            </div>
            <div className="space-y-2">
              <Label>Email (optional)</Label>
              <Input value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="name@email.com" inputMode="email" />
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} placeholder="What are they asking for?" rows={4} className="resize-none" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)} disabled={submitting}>Cancel</Button>
              <Button type="submit" disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Inquiry</DialogTitle>
            <DialogDescription>{selected?.name}</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium text-foreground text-right">{selected.name}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Email</span>
                <span className="text-right">{selected.email || '—'}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Created</span>
                <span className="text-right">{formatDate(selected.created_at)}</span>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-muted-foreground text-xs mb-1">Message</p>
                <p className="text-foreground whitespace-pre-wrap">{selected.message}</p>
              </div>
              {selected.gym_id && (
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Gym ID</span>
                  <span className="font-mono text-xs truncate max-w-[240px]" title={selected.gym_id}>
                    {selected.gym_id}
                  </span>
                </div>
              )}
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
