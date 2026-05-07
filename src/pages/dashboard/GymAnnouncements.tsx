import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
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
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { gymOpsService, gymScheduleService, type GymAnnouncement, type GymSchedule } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import { Bell, CalendarDays, Download, Loader2, Plus, Search, Trash2, Eye, Pencil, Pin } from 'lucide-react';

const DAYS: Array<{ key: keyof GymSchedule['weekly']; label: string }> = [
  { key: 'mon', label: 'Mon' },
  { key: 'tue', label: 'Tue' },
  { key: 'wed', label: 'Wed' },
  { key: 'thu', label: 'Thu' },
  { key: 'fri', label: 'Fri' },
  { key: 'sat', label: 'Sat' },
  { key: 'sun', label: 'Sun' },
];

function isoDate(d: Date) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export default function GymAnnouncements() {
  const { toast } = useToast();

  // Schedule
  const [scheduleLoading, setScheduleLoading] = useState(true);
  const [scheduleSaving, setScheduleSaving] = useState(false);
  const [schedule, setSchedule] = useState<GymSchedule | null>(null);
  const [selectedClosures, setSelectedClosures] = useState<Date[] | undefined>(undefined);
  const [closureLabel, setClosureLabel] = useState('');

  // Announcements
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<GymAnnouncement[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'draft' | 'published'>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 20 | 50>(10);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [selected, setSelected] = useState<GymAnnouncement | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: '',
    body: '',
    audience: ['all'] as Array<'trainer' | 'member' | 'all'>,
    status: 'draft' as 'draft' | 'published',
    pinned: false,
  });

  const offset = (page - 1) * pageSize;

  const loadSchedule = async () => {
    setScheduleLoading(true);
    try {
      const res = await gymScheduleService.get();
      setSchedule(res.data.schedule);
      const dates = (res.data.schedule?.closures || [])
        .map((c) => new Date(c.date))
        .filter((d) => !Number.isNaN(d.getTime()));
      setSelectedClosures(dates);
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
      setSchedule(null);
    } finally {
      setScheduleLoading(false);
    }
  };

  const loadAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await gymOpsService.announcements.list({
        q: search.trim() || undefined,
        status: status === 'all' ? undefined : status,
        limit: pageSize,
        offset,
      });
      setItems(res.data.items ?? []);
      setTotal(res.data.total ?? 0);
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSchedule();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    void loadAnnouncements();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [search, status, pageSize]);

  useEffect(() => {
    void loadAnnouncements();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const closuresPayload = useMemo(() => {
    const dates = (selectedClosures || []).map((d) => ({ date: new Date(isoDate(d)).toISOString(), label: null as any }));
    // allow custom label for most recently selected day
    if (dates.length > 0 && closureLabel.trim()) {
      dates[dates.length - 1].label = closureLabel.trim();
    }
    return dates;
  }, [selectedClosures, closureLabel]);

  const saveSchedule = async () => {
    if (!schedule) return;
    setScheduleSaving(true);
    try {
      const res = await gymScheduleService.update({
        weekly: schedule.weekly,
        closures: closuresPayload.map((c) => ({ date: c.date, label: c.label || null })),
      });
      setSchedule(res.data.schedule);
      toast({ title: 'Saved', description: 'Gym schedule updated.' });
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setScheduleSaving(false);
    }
  };

  const exportCsv = () => {
    if (items.length === 0) return;
    const esc = (v: unknown) => `"${String(v ?? '').split('"').join('""')}"`;
    const rows = items.map((a) => ({
      id: a.id,
      title: a.title,
      status: a.status,
      audience: (a.audience || []).join('|'),
      pinned: a.pinned ? 'true' : 'false',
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
    a.download = `gym-announcements-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await gymOpsService.announcements.create({
        title: form.title.trim(),
        body: form.body.trim(),
        audience: form.audience,
        status: form.status,
        pinned: form.pinned,
      });
      toast({ title: 'Created', description: 'Announcement saved.' });
      setCreateOpen(false);
      setForm({ title: '', body: '', audience: ['all'], status: 'draft', pinned: false });
      void loadAnnouncements();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const onUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    try {
      await gymOpsService.announcements.update(selected.id, {
        title: form.title.trim(),
        body: form.body.trim(),
        audience: form.audience,
        status: form.status,
        pinned: form.pinned,
      });
      toast({ title: 'Updated', description: 'Announcement updated.' });
      setEditOpen(false);
      setSelected(null);
      void loadAnnouncements();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const onDelete = async (a: GymAnnouncement) => {
    const ok = window.confirm(`Delete announcement "${a.title}"?`);
    if (!ok) return;
    try {
      await gymOpsService.announcements.delete(a.id);
      toast({ title: 'Deleted' });
      void loadAnnouncements();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    }
  };

  const openView = (a: GymAnnouncement) => {
    setSelected(a);
    setViewOpen(true);
  };
  const openEdit = (a: GymAnnouncement) => {
    setSelected(a);
    setForm({
      title: a.title,
      body: a.body,
      audience: (a.audience as any) || ['all'],
      status: a.status,
      pinned: Boolean(a.pinned),
    });
    setEditOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground truncate">Announcements & Schedule</h2>
              <Badge variant="secondary">Gym Admin</Badge>
            </div>
            <p className="text-muted-foreground text-sm">
              Configure weekly open/close hours + closure days, and publish announcements to members and trainers.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-xl shadow-card p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-primary" />
                <div className="font-semibold text-foreground">Gym schedule</div>
              </div>
              <Button onClick={saveSchedule} disabled={scheduleLoading || scheduleSaving || !schedule} className="gradient-primary border-0 text-primary-foreground">
                {scheduleSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Weekly hours are shown on Trainer/Member dashboards. Closure days override weekly hours.
            </p>

            {scheduleLoading ? (
              <div className="mt-6 text-muted-foreground flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</div>
            ) : schedule ? (
              <div className="mt-5 space-y-5">
                <div className="rounded-lg border border-border p-4 space-y-3">
                  <div className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <Bell className="w-4 h-4 text-muted-foreground" /> Weekly open / close
                  </div>
                  <Separator />
                  <div className="space-y-3">
                    {DAYS.map((d) => {
                      const day = schedule.weekly[d.key];
                      return (
                        <div key={d.key} className="grid grid-cols-12 gap-2 items-center">
                          <div className="col-span-2 text-sm text-foreground font-medium">{d.label}</div>
                          <div className="col-span-3 flex items-center gap-2">
                            <Checkbox
                              checked={!day.closed}
                              onCheckedChange={(v) => setSchedule((s) => s ? ({ ...s, weekly: { ...s.weekly, [d.key]: { ...s.weekly[d.key], closed: !Boolean(v) } } }) : s)}
                            />
                            <span className="text-xs text-muted-foreground">{day.closed ? 'Closed' : 'Open'}</span>
                          </div>
                          <div className="col-span-3">
                            <Input
                              type="time"
                              value={day.open || '06:00'}
                              disabled={day.closed}
                              onChange={(e) => setSchedule((s) => s ? ({ ...s, weekly: { ...s.weekly, [d.key]: { ...s.weekly[d.key], open: e.target.value } } }) : s)}
                              className="bg-background"
                            />
                          </div>
                          <div className="col-span-1 text-center text-xs text-muted-foreground">to</div>
                          <div className="col-span-3">
                            <Input
                              type="time"
                              value={day.close || '22:00'}
                              disabled={day.closed}
                              onChange={(e) => setSchedule((s) => s ? ({ ...s, weekly: { ...s.weekly, [d.key]: { ...s.weekly[d.key], close: e.target.value } } }) : s)}
                              className="bg-background"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-lg border border-border p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-semibold text-foreground">Closure days</div>
                    <div className="text-xs text-muted-foreground">{(selectedClosures || []).length} selected</div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Pick dates when the gym is closed (holidays, maintenance). These dates will reflect immediately.
                  </p>
                  <div className="mt-3 rounded-lg border border-border bg-muted/10">
                    <Calendar
                      mode="multiple"
                      selected={selectedClosures}
                      onSelect={(v) => setSelectedClosures(v)}
                    />
                  </div>
                  <div className="mt-3">
                    <Label className="text-xs">Label for the last selected day (optional)</Label>
                    <Input value={closureLabel} onChange={(e) => setClosureLabel(e.target.value)} className="mt-1 bg-background" placeholder="e.g., Diwali, Maintenance" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-6 text-sm text-muted-foreground">Could not load schedule.</div>
            )}
          </div>

          <div className="bg-card border border-border rounded-xl shadow-card">
            <div className="p-5 border-b border-border flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-primary" />
                  <div className="font-semibold text-foreground">Announcements</div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={exportCsv} disabled={loading || items.length === 0}>
                    <Download className="w-4 h-4 mr-2" /> Export
                  </Button>
                  <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => setCreateOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" /> New
                  </Button>
                </div>
              </div>
              <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
                <div className="relative max-w-sm flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search announcements..." className="pl-9 bg-background w-full" />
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

            {loading ? (
              <div className="p-6 text-muted-foreground flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="min-w-[860px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Audience</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Pinned</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell className="font-medium max-w-[260px] truncate">{a.title}</TableCell>
                        <TableCell className="text-muted-foreground">{(a.audience || []).join(', ')}</TableCell>
                        <TableCell>
                          <Badge variant={a.status === 'published' ? 'default' : 'secondary'} className={a.status === 'published' ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                            {a.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{a.pinned ? <Pin className="w-4 h-4 text-primary" /> : '—'}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">{new Date(a.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button size="sm" variant="outline" onClick={() => openView(a)}>
                              <Eye className="w-4 h-4 mr-2" /> View
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => openEdit(a)}>
                              <Pencil className="w-4 h-4 mr-2" /> Edit
                            </Button>
                            <Button size="sm" variant="outline" className="text-destructive" onClick={() => void onDelete(a)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {!loading && total > 0 && (
              <div className="p-4 border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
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
          </div>
        </div>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className="sm:max-w-xl max-h-[85vh] p-0 overflow-hidden flex flex-col">
            <DialogHeader className="px-6 pt-6 pb-4 border-b border-border shrink-0">
              <DialogTitle>New announcement</DialogTitle>
            </DialogHeader>
            <form onSubmit={onCreate} className="flex-1 min-h-0 flex flex-col">
              <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-4">
                <div>
                  <Label>Title</Label>
                  <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="mt-1 bg-background" required />
                </div>
                <div>
                  <Label>Body</Label>
                  <Textarea value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} className="mt-1 bg-background min-h-[140px]" required />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Status</Label>
                    <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v as any }))}>
                      <SelectTrigger className="mt-1 bg-background"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/10 p-3">
                    <div className="space-y-0.5">
                      <div className="text-xs font-medium text-foreground">Pin announcement</div>
                      <div className="text-xs text-muted-foreground">Pinned announcements appear first.</div>
                    </div>
                    <Checkbox checked={form.pinned} onCheckedChange={(v) => setForm((f) => ({ ...f, pinned: Boolean(v) }))} />
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Audience</Label>
                    <Select
                      value={(form.audience || ['all']).join('|')}
                      onValueChange={(v) => setForm((f) => ({ ...f, audience: v.split('|') as any }))}
                    >
                      <SelectTrigger className="mt-1 bg-background"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All (trainers + members)</SelectItem>
                        <SelectItem value="trainer">Trainers only</SelectItem>
                        <SelectItem value="member">Members only</SelectItem>
                        <SelectItem value="trainer|member">Trainers + Members</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <div className="px-6 py-4 border-t border-border bg-muted/20 w-full flex items-center justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setCreateOpen(false)} disabled={submitting}>Cancel</Button>
                  <Button type="submit" disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
                  </Button>
                </div>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="sm:max-w-xl max-h-[85vh] p-0 overflow-hidden flex flex-col">
            <DialogHeader className="px-6 pt-6 pb-4 border-b border-border shrink-0">
              <DialogTitle>Edit announcement</DialogTitle>
            </DialogHeader>
            <form onSubmit={onUpdate} className="flex-1 min-h-0 flex flex-col">
              <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-4">
                <div>
                  <Label>Title</Label>
                  <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="mt-1 bg-background" required />
                </div>
                <div>
                  <Label>Body</Label>
                  <Textarea value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} className="mt-1 bg-background min-h-[140px]" required />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Status</Label>
                    <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v as any }))}>
                      <SelectTrigger className="mt-1 bg-background"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/10 p-3">
                    <div className="space-y-0.5">
                      <div className="text-xs font-medium text-foreground">Pin announcement</div>
                      <div className="text-xs text-muted-foreground">Pinned announcements appear first.</div>
                    </div>
                    <Checkbox checked={form.pinned} onCheckedChange={(v) => setForm((f) => ({ ...f, pinned: Boolean(v) }))} />
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Audience</Label>
                    <Select
                      value={(form.audience || ['all']).join('|')}
                      onValueChange={(v) => setForm((f) => ({ ...f, audience: v.split('|') as any }))}
                    >
                      <SelectTrigger className="mt-1 bg-background"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All (trainers + members)</SelectItem>
                        <SelectItem value="trainer">Trainers only</SelectItem>
                        <SelectItem value="member">Members only</SelectItem>
                        <SelectItem value="trainer|member">Trainers + Members</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <div className="px-6 py-4 border-t border-border bg-muted/20 w-full flex items-center justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setEditOpen(false)} disabled={submitting}>Cancel</Button>
                  <Button type="submit" disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update'}
                  </Button>
                </div>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={viewOpen} onOpenChange={setViewOpen}>
          <DialogContent className="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>{selected?.title || 'Announcement'}</DialogTitle>
            </DialogHeader>
            {selected && (
              <div className="space-y-3 text-sm">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">{(selected.audience || []).join(', ')}</Badge>
                  <Badge variant="outline">{selected.status}</Badge>
                  {selected.pinned ? <Badge variant="outline">Pinned</Badge> : null}
                </div>
                <div className="rounded-lg border border-border bg-muted/20 p-3 whitespace-pre-wrap">{selected.body}</div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setViewOpen(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

