import { useEffect, useMemo, useState } from 'react';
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
import { operationsService, type EmailTemplate } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import { Download, Eye, Loader2, Mail, Pencil, Plus, Search, Trash2 } from 'lucide-react';

export default function EmailTemplates() {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [category, setCategory] = useState<string>('all');
  const [sort, setSort] = useState<'updated' | 'name_az'>('updated');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 20 | 50>(10);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<EmailTemplate[]>([]);
  const [total, setTotal] = useState(0);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [selected, setSelected] = useState<EmailTemplate | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState<{
    name: string;
    key: string;
    category: string;
    subject: string;
    html: string;
    text: string;
    is_active: boolean;
  }>({
    name: '',
    key: '',
    category: '',
    subject: '',
    html: '',
    text: '',
    is_active: true,
  });

  const offset = (page - 1) * pageSize;

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((t) => t.category && set.add(String(t.category)));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await operationsService.emailTemplates.list({
        q: search.trim() || undefined,
        status: status === 'all' ? undefined : status,
        type: category === 'all' ? undefined : category,
        limit: pageSize,
        offset,
      });
      const data = res.data;
      let next = data.items ?? [];
      if (sort === 'name_az') next = [...next].sort((a, b) => a.name.localeCompare(b.name));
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
  }, [search, status, category, sort, pageSize]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, category]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const exportCsv = () => {
    if (items.length === 0) return;
    const esc = (v: unknown) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const rows = items.map((t) => ({
      id: t.id,
      key: t.key,
      name: t.name,
      category: t.category ?? '',
      subject: t.subject,
      is_active: t.is_active ? 'true' : 'false',
      updated_at: t.updated_at,
    }));
    const header = Object.keys(rows[0]).join(',');
    const csv = [header, ...rows.map((r) => Object.values(r).map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `email-templates-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openView = (t: EmailTemplate) => {
    setSelected(t);
    setViewOpen(true);
  };
  const openEdit = (t: EmailTemplate) => {
    setSelected(t);
    setForm({
      name: t.name,
      key: t.key,
      category: t.category || '',
      subject: t.subject,
      html: t.html || '',
      text: t.text || '',
      is_active: Boolean(t.is_active),
    });
    setEditOpen(true);
  };

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.key.trim() || !form.subject.trim()) {
      toast({ title: 'Validation', description: 'Name, key and subject are required', variant: 'destructive' });
      return;
    }
    if (!form.html.trim() && !form.text.trim()) {
      toast({ title: 'Validation', description: 'Add HTML or Text content', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      await operationsService.emailTemplates.create({
        name: form.name.trim(),
        key: form.key.trim(),
        category: form.category.trim() || null,
        subject: form.subject.trim(),
        html: form.html.trim() || null,
        text: form.text.trim() || null,
        is_active: form.is_active,
      });
      toast({ title: 'Saved', description: 'Template created.' });
      setCreateOpen(false);
      setForm({ name: '', key: '', category: '', subject: '', html: '', text: '', is_active: true });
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
    if (!form.name.trim() || !form.key.trim() || !form.subject.trim()) {
      toast({ title: 'Validation', description: 'Name, key and subject are required', variant: 'destructive' });
      return;
    }
    if (!form.html.trim() && !form.text.trim()) {
      toast({ title: 'Validation', description: 'Add HTML or Text content', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      await operationsService.emailTemplates.update(selected.id, {
        name: form.name.trim(),
        key: form.key.trim(),
        category: form.category.trim() || null,
        subject: form.subject.trim(),
        html: form.html.trim() || null,
        text: form.text.trim() || null,
        is_active: form.is_active,
      });
      toast({ title: 'Updated', description: 'Template updated.' });
      setEditOpen(false);
      setSelected(null);
      load();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const onDelete = async (t: EmailTemplate) => {
    const ok = window.confirm(`Delete template "${t.name}"? This cannot be undone.`);
    if (!ok) return;
    try {
      await operationsService.emailTemplates.delete(t.id);
      toast({ title: 'Deleted' });
      load();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    }
  };

  const toggleActive = async (t: EmailTemplate) => {
    try {
      await operationsService.emailTemplates.update(t.id, { is_active: !t.is_active });
      toast({ title: 'Updated', description: `Template ${!t.is_active ? 'activated' : 'disabled'}.` });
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
            <h2 className="font-display text-2xl font-bold text-foreground">Email Templates</h2>
            <Badge variant="secondary">Operations</Badge>
          </div>
          <p className="text-muted-foreground text-sm">Manage email templates for transactional and marketing messages.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={exportCsv} disabled={loading || items.length === 0}>
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
          <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> New template
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-card">
        <div className="p-4 border-b border-border">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search templates..."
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
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="w-full sm:w-[170px] bg-background"><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(v) => setSort(v as any)}>
                <SelectTrigger className="w-full sm:w-[160px] bg-background"><SelectValue placeholder="Sort" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="updated">Recently updated</SelectItem>
                  <SelectItem value="name_az">Name (A–Z)</SelectItem>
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
                <TableHead>Template</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Last updated</TableHead>
                <TableHead>Status</TableHead>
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
                      <Mail className="w-10 h-10 opacity-50" />
                      No templates found.
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                items.map((t) => (
                <TableRow>
                  <TableCell className="font-medium text-foreground">
                    <div className="flex flex-col">
                      <span className="truncate max-w-[280px]">{t.name}</span>
                      <span className="text-xs text-muted-foreground font-mono">{t.key}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{t.category || '—'}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{new Date(t.updated_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</TableCell>
                  <TableCell>
                    <Badge variant={t.is_active ? 'default' : 'secondary'} className={t.is_active ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                      {t.is_active ? 'active' : 'inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openView(t)}><Eye className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => openEdit(t)}><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => toggleActive(t)} title={t.is_active ? 'Disable' : 'Activate'}>
                        <span className="text-xs font-semibold px-2 py-1 rounded-md border border-border">
                          {t.is_active ? 'Disable' : 'Activate'}
                        </span>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => onDelete(t)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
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
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>New email template</DialogTitle>
            <DialogDescription>Define subject + HTML/Text content. Use stable keys for code-based sending later.</DialogDescription>
          </DialogHeader>
          <form onSubmit={onCreate} className="grid gap-4 py-2">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="bg-background" />
              </div>
              <div className="space-y-2">
                <Label>Key</Label>
                <Input value={form.key} onChange={(e) => setForm((f) => ({ ...f, key: e.target.value }))} placeholder="e.g. onboarding.welcome" className="bg-background font-mono" />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Input value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} placeholder="transactional / marketing" className="bg-background" />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.is_active ? 'active' : 'inactive'} onValueChange={(v) => setForm((f) => ({ ...f, is_active: v === 'active' }))}>
                  <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Subject</Label>
              <Input value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} className="bg-background" />
            </div>
            <div className="space-y-2">
              <Label>HTML (optional)</Label>
              <Textarea value={form.html} onChange={(e) => setForm((f) => ({ ...f, html: e.target.value }))} rows={8} className="bg-background font-mono resize-none" placeholder="<h1>Hi {{name}}</h1>" />
            </div>
            <div className="space-y-2">
              <Label>Text (optional)</Label>
              <Textarea value={form.text} onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))} rows={6} className="bg-background font-mono resize-none" placeholder="Hi {{name}}," />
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
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Edit template</DialogTitle>
            <DialogDescription>{selected?.name}</DialogDescription>
          </DialogHeader>
          <form onSubmit={onUpdate} className="grid gap-4 py-2">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="bg-background" />
              </div>
              <div className="space-y-2">
                <Label>Key</Label>
                <Input value={form.key} onChange={(e) => setForm((f) => ({ ...f, key: e.target.value }))} className="bg-background font-mono" />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Input value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="bg-background" />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.is_active ? 'active' : 'inactive'} onValueChange={(v) => setForm((f) => ({ ...f, is_active: v === 'active' }))}>
                  <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Subject</Label>
              <Input value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} className="bg-background" />
            </div>
            <div className="space-y-2">
              <Label>HTML (optional)</Label>
              <Textarea value={form.html} onChange={(e) => setForm((f) => ({ ...f, html: e.target.value }))} rows={8} className="bg-background font-mono resize-none" />
            </div>
            <div className="space-y-2">
              <Label>Text (optional)</Label>
              <Textarea value={form.text} onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))} rows={6} className="bg-background font-mono resize-none" />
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
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Template preview</DialogTitle>
            <DialogDescription className="font-mono">{selected?.key}</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div className="flex flex-wrap gap-2">
                <Badge variant={selected.is_active ? 'default' : 'secondary'} className={selected.is_active ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                  {selected.is_active ? 'active' : 'inactive'}
                </Badge>
                {selected.category && <Badge variant="outline">{selected.category}</Badge>}
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <p className="text-xs text-muted-foreground mb-1">Subject</p>
                <p className="font-medium">{selected.subject}</p>
              </div>
              {selected.html ? (
                <div className="rounded-lg border border-border overflow-hidden">
                  <div className="px-3 py-2 text-xs text-muted-foreground border-b border-border bg-muted/40">HTML preview</div>
                  <iframe
                    title="Email HTML Preview"
                    sandbox=""
                    className="w-full h-[320px] bg-background"
                    srcDoc={selected.html}
                  />
                </div>
              ) : (
                <div className="rounded-lg border border-border bg-muted/30 p-3 text-muted-foreground text-sm">
                  No HTML content.
                </div>
              )}
              {selected.text && (
                <div className="rounded-lg border border-border bg-muted/30 p-3">
                  <p className="text-xs text-muted-foreground mb-1">Text</p>
                  <pre className="text-xs whitespace-pre-wrap break-words">{selected.text}</pre>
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

