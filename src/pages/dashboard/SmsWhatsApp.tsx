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
import { operationsService, type MessageCampaign } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import { Download, Eye, Loader2, MessageSquare, Pencil, Plus, Search, Send, Trash2 } from 'lucide-react';

export default function SmsWhatsApp() {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [channel, setChannel] = useState<'all' | 'sms' | 'whatsapp'>('all');
  const [status, setStatus] = useState<'all' | 'draft' | 'sent'>('all');
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 20 | 50>(10);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<MessageCampaign[]>([]);
  const [total, setTotal] = useState(0);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [selected, setSelected] = useState<MessageCampaign | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState<{
    title: string;
    channel: 'sms' | 'whatsapp';
    message: string;
    recipientsText: string;
    status: 'draft' | 'sent';
  }>({
    title: '',
    channel: 'sms',
    message: '',
    recipientsText: '',
    status: 'draft',
  });

  const offset = (page - 1) * pageSize;

  const parseRecipients = (text: string) => {
    const parts = text
      .split(/[\n,]+/g)
      .map((p) => p.trim())
      .filter(Boolean);
    return Array.from(new Set(parts));
  };

  const load = async () => {
    setLoading(true);
    try {
      const res = await operationsService.messageCampaigns.list({
        q: search.trim() || undefined,
        status: status === 'all' ? undefined : (status as any),
        type: channel === 'all' ? undefined : (channel as any),
        limit: pageSize,
        offset,
      });
      const data = res.data;
      let next = data.items ?? [];
      if (sort === 'oldest') next = [...next].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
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
  }, [search, channel, status, sort, pageSize]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, channel, status]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const exportCsv = () => {
    if (items.length === 0) return;
    const esc = (v: unknown) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const rows = items.map((c) => ({
      id: c.id,
      title: c.title,
      channel: c.channel,
      status: c.status,
      recipients: (c.to || []).join('|'),
      created_at: c.created_at,
      sent_at: c.sent_at || '',
    }));
    const header = Object.keys(rows[0]).join(',');
    const csv = [header, ...rows.map((r) => Object.values(r).map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `message-campaigns-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openView = (c: MessageCampaign) => {
    setSelected(c);
    setViewOpen(true);
  };
  const openEdit = (c: MessageCampaign) => {
    setSelected(c);
    setForm({
      title: c.title,
      channel: c.channel,
      message: c.message,
      recipientsText: (c.to || []).join('\n'),
      status: c.status,
    });
    setEditOpen(true);
  };

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const to = parseRecipients(form.recipientsText);
    if (!form.title.trim() || !form.message.trim() || to.length === 0) {
      toast({ title: 'Validation', description: 'Title, message and at least 1 recipient are required', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      await operationsService.messageCampaigns.create({
        title: form.title.trim(),
        channel: form.channel,
        message: form.message.trim(),
        to,
        status: form.status,
      });
      toast({ title: 'Saved', description: form.status === 'sent' ? 'Campaign marked as sent.' : 'Campaign saved as draft.' });
      setCreateOpen(false);
      setForm({ title: '', channel: 'sms', message: '', recipientsText: '', status: 'draft' });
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
    const to = parseRecipients(form.recipientsText);
    if (!form.title.trim() || !form.message.trim() || to.length === 0) {
      toast({ title: 'Validation', description: 'Title, message and at least 1 recipient are required', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      await operationsService.messageCampaigns.update(selected.id, {
        title: form.title.trim(),
        message: form.message.trim(),
        to,
        status: form.status,
      });
      toast({ title: 'Updated', description: 'Campaign updated.' });
      setEditOpen(false);
      setSelected(null);
      load();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const onDelete = async (c: MessageCampaign) => {
    const ok = window.confirm(`Delete campaign "${c.title}"? This cannot be undone.`);
    if (!ok) return;
    try {
      await operationsService.messageCampaigns.delete(c.id);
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
            <h2 className="font-display text-2xl font-bold text-foreground">SMS / WhatsApp</h2>
            <Badge variant="secondary">Operations</Badge>
          </div>
          <p className="text-muted-foreground text-sm">Templates, campaigns, and delivery tracking for messaging.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={exportCsv} disabled={loading || items.length === 0}>
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
          <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> New message
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-card">
        <div className="p-4 border-b border-border">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search campaigns..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-background w-full"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={channel} onValueChange={(v) => setChannel(v as any)}>
                <SelectTrigger className="w-full sm:w-[160px] bg-background"><SelectValue placeholder="Channel" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All channels</SelectItem>
                  <SelectItem value="sms">SMS</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                </SelectContent>
              </Select>
              <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                <SelectTrigger className="w-full sm:w-[160px] bg-background"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="sent">Sent</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(v) => setSort(v as any)}>
                <SelectTrigger className="w-full sm:w-[160px] bg-background"><SelectValue placeholder="Sort" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="oldest">Oldest</SelectItem>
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
                <TableHead>Campaign</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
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
                      <MessageSquare className="w-10 h-10 opacity-50" />
                      No campaigns found.
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                items.map((c) => (
                <TableRow>
                  <TableCell className="font-medium text-foreground max-w-[320px] truncate">{c.title}</TableCell>
                  <TableCell className="text-muted-foreground capitalize">{c.channel}</TableCell>
                  <TableCell>
                    <Badge variant={c.status === 'sent' ? 'default' : 'secondary'} className={c.status === 'sent' ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                      {c.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(c.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openView(c)}><Eye className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => openEdit(c)}><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => onDelete(c)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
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
            <DialogTitle>New campaign</DialogTitle>
            <DialogDescription>Create SMS/WhatsApp campaigns. Mark as “Sent” when delivered via your provider.</DialogDescription>
          </DialogHeader>
          <form onSubmit={onCreate} className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="bg-background" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Channel</Label>
                <Select value={form.channel} onValueChange={(v) => setForm((f) => ({ ...f, channel: v as any }))}>
                  <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sms">SMS</SelectItem>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v as any }))}>
                  <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="sent">Sent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} rows={5} className="bg-background resize-none" />
            </div>
            <div className="space-y-2">
              <Label>Recipients (one per line, or comma-separated)</Label>
              <Textarea
                value={form.recipientsText}
                onChange={(e) => setForm((f) => ({ ...f, recipientsText: e.target.value }))}
                rows={5}
                className="bg-background font-mono resize-none"
                placeholder="+919876543210\n+919812345678"
              />
              <p className="text-xs text-muted-foreground">
                Parsed recipients: <span className="font-medium text-foreground">{parseRecipients(form.recipientsText).length}</span>
              </p>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)} disabled={submitting}>Cancel</Button>
              <Button type="submit" disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4 mr-2" /> Save</>}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit campaign</DialogTitle>
            <DialogDescription>{selected?.title}</DialogDescription>
          </DialogHeader>
          <form onSubmit={onUpdate} className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="bg-background" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Channel</Label>
                <Input value={form.channel} disabled className="bg-background capitalize" />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v as any }))}>
                  <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="sent">Sent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} rows={5} className="bg-background resize-none" />
            </div>
            <div className="space-y-2">
              <Label>Recipients</Label>
              <Textarea value={form.recipientsText} onChange={(e) => setForm((f) => ({ ...f, recipientsText: e.target.value }))} rows={5} className="bg-background font-mono resize-none" />
              <p className="text-xs text-muted-foreground">
                Parsed recipients: <span className="font-medium text-foreground">{parseRecipients(form.recipientsText).length}</span>
              </p>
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
            <DialogTitle>Campaign</DialogTitle>
            <DialogDescription>{selected?.title}</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="capitalize">{selected.channel}</Badge>
                <Badge variant={selected.status === 'sent' ? 'default' : 'secondary'} className={selected.status === 'sent' ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                  {selected.status}
                </Badge>
                <Badge variant="outline">{(selected.to || []).length} recipients</Badge>
              </div>
              <div className="rounded-lg bg-muted/40 border border-border p-3 whitespace-pre-wrap">{selected.message}</div>
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <p className="text-xs text-muted-foreground mb-1">Recipients</p>
                <pre className="text-xs whitespace-pre-wrap break-words">{(selected.to || []).join('\n')}</pre>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-xs text-muted-foreground">
                <div>Created: {new Date(selected.created_at).toLocaleString('en-IN')}</div>
                <div>Sent: {selected.sent_at ? new Date(selected.sent_at).toLocaleString('en-IN') : '—'}</div>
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

