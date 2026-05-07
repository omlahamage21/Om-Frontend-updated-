import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { auditService, type AuditEvent } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import { Download, Eye, Loader2, Search } from 'lucide-react';

const formatDate = (d: string) =>
  new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export default function AuditLog() {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const gymIdFromUrl = searchParams.get('gym_id') || '';
  const [items, setItems] = useState<AuditEvent[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState('');
  const [action, setAction] = useState('all');
  const [entityType, setEntityType] = useState('all');
  const [actorRole, setActorRole] = useState('all');
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<25 | 50 | 100>(25);

  const [detailOpen, setDetailOpen] = useState(false);
  const [selected, setSelected] = useState<AuditEvent | null>(null);

  const offset = (page - 1) * pageSize;

  const load = async () => {
    setLoading(true);
    try {
      const res = await auditService.list({
        q: q.trim() || undefined,
        action: action === 'all' ? undefined : action,
        entity_type: entityType === 'all' ? undefined : entityType,
        actor_role: actorRole === 'all' ? undefined : actorRole,
        gym_id: gymIdFromUrl || undefined,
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
  }, [offset, pageSize, sort, gymIdFromUrl]);

  useEffect(() => {
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, action, entityType, actorRole, gymIdFromUrl]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, action, entityType, actorRole, gymIdFromUrl]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const actionOptions = useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => i.action && set.add(i.action));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const entityOptions = useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => i.entity_type && set.add(String(i.entity_type)));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const roleOptions = useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => i.actor_role && set.add(String(i.actor_role)));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const openDetail = (e: AuditEvent) => {
    setSelected(e);
    setDetailOpen(true);
  };

  const exportCsv = () => {
    if (items.length === 0) return;
    const esc = (v: unknown) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const rows = items.map((e) => ({
      id: e.id,
      created_at: e.created_at,
      action: e.action,
      entity_type: e.entity_type ?? '',
      entity_id: e.entity_id ?? '',
      actor_email: e.actor_email ?? '',
      actor_role: e.actor_role ?? '',
      summary: e.summary ?? '',
      gym_id: e.gym_id ?? '',
      ip: e.ip ?? '',
    }));
    const header = Object.keys(rows[0]).join(',');
    const csv = [header, ...rows.map((r) => Object.values(r).map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="w-full max-w-full min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-2xl font-bold text-foreground truncate">Audit Log</h2>
            <Badge variant="secondary">Security</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            Track platform actions (users, members, trainers, tickets) with searchable history.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={exportCsv} disabled={loading || items.length === 0}>
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-card">
        <div className="p-4 border-b border-border">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search action, actor, summary..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="pl-9 bg-background w-full"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex items-center gap-2">
                <Label className="text-xs text-muted-foreground hidden sm:block">Action</Label>
                <Select value={action} onValueChange={setAction}>
                  <SelectTrigger className="w-full sm:w-[190px] bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All actions</SelectItem>
                    {actionOptions.map((a) => (
                      <SelectItem key={a} value={a}>{a}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Select value={entityType} onValueChange={setEntityType}>
                <SelectTrigger className="w-full sm:w-[170px] bg-background"><SelectValue placeholder="Entity" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All entities</SelectItem>
                  {entityOptions.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={actorRole} onValueChange={setActorRole}>
                <SelectTrigger className="w-full sm:w-[170px] bg-background"><SelectValue placeholder="Role" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All roles</SelectItem>
                  {roleOptions.map((r) => (
                    <SelectItem key={r} value={r}>{r.replace('_', ' ')}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(v) => setSort(v as any)}>
                <SelectTrigger className="w-full sm:w-[150px] bg-background"><SelectValue placeholder="Sort" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="oldest">Oldest</SelectItem>
                </SelectContent>
              </Select>
              <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v) as any)}>
                <SelectTrigger className="w-full sm:w-[140px] bg-background"><SelectValue placeholder="Page size" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="25">25 / page</SelectItem>
                  <SelectItem value="50">50 / page</SelectItem>
                  <SelectItem value="100">100 / page</SelectItem>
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
            <Table className="min-w-[980px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Summary</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                      No audit events found.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((e) => (
                    <TableRow key={e.id}>
                      <TableCell className="text-muted-foreground text-sm">{formatDate(e.created_at)}</TableCell>
                      <TableCell className="font-medium text-foreground">{e.action}</TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className="flex flex-col">
                          <span className="text-foreground/90">{e.entity_type || '—'}</span>
                          <span className="text-xs">{e.entity_id ? String(e.entity_id).slice(0, 10) + '…' : ''}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className="flex flex-col">
                          <span className="text-foreground/90">{e.actor_email || e.actor_name || '—'}</span>
                          <span className="text-xs capitalize">{(e.actor_role || '').replace('_', ' ')}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground max-w-[360px] truncate">{e.summary || '—'}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => openDetail(e)}>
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

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Audit event</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="rounded-lg border border-border bg-muted/30 p-3">
                  <p className="text-xs text-muted-foreground">Time</p>
                  <p className="font-medium">{formatDate(selected.created_at)}</p>
                </div>
                <div className="rounded-lg border border-border bg-muted/30 p-3">
                  <p className="text-xs text-muted-foreground">Action</p>
                  <p className="font-medium">{selected.action}</p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="rounded-lg border border-border bg-muted/30 p-3">
                  <p className="text-xs text-muted-foreground">Actor</p>
                  <p className="font-medium">{selected.actor_email || selected.actor_name || '—'}</p>
                  <p className="text-xs text-muted-foreground capitalize">{(selected.actor_role || '').replace('_', ' ')}</p>
                </div>
                <div className="rounded-lg border border-border bg-muted/30 p-3">
                  <p className="text-xs text-muted-foreground">Entity</p>
                  <p className="font-medium">{selected.entity_type || '—'}</p>
                  <p className="text-xs text-muted-foreground font-mono break-all">{selected.entity_id || ''}</p>
                </div>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <p className="text-xs text-muted-foreground">Summary</p>
                <p className="font-medium">{selected.summary || '—'}</p>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <p className="text-xs text-muted-foreground">Meta</p>
                <pre className="text-xs overflow-auto max-h-[240px] whitespace-pre-wrap break-words">
                  {JSON.stringify(selected.meta ?? {}, null, 2)}
                </pre>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="rounded-lg border border-border bg-muted/30 p-3">
                  <p className="text-xs text-muted-foreground">IP</p>
                  <p className="font-mono text-xs">{selected.ip || '—'}</p>
                </div>
                <div className="rounded-lg border border-border bg-muted/30 p-3">
                  <p className="text-xs text-muted-foreground">User agent</p>
                  <p className="text-xs break-words">{selected.user_agent || '—'}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
