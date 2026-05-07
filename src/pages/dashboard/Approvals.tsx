import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { getApiErrorMessage } from '@/lib/apiError';
import { approvalsService, type PendingApprovalUser } from '@/services/endpoints';
import { Loader2, Search, ShieldCheck, XCircle } from 'lucide-react';

export default function Approvals() {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<'all' | 'trainer' | 'member'>('all');
  const [status, setStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 20 | 50>(10);
  const offset = (page - 1) * pageSize;

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<PendingApprovalUser[]>([]);
  const [total, setTotal] = useState(0);

  const [selected, setSelected] = useState<Record<string, boolean>>({});

  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectTargetIds, setRejectTargetIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [approveOpen, setApproveOpen] = useState(false);
  const [approveTargetIds, setApproveTargetIds] = useState<string[]>([]);
  const [approveExpiresAt, setApproveExpiresAt] = useState('');

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const selectedIds = useMemo(() => Object.keys(selected).filter((id) => selected[id]), [selected]);
  const selectedTarget = useMemo(() => items.find((u) => String(u.id) === String(approveTargetIds[0] || '')), [items, approveTargetIds]);

  useEffect(() => {
    setPage(1);
  }, [search, role, status, pageSize]);

  const load = async () => {
    setLoading(true);
    try {
      const q = search.trim() || undefined;
      const r = role === 'all' ? undefined : role;
      const res = await approvalsService.list({ q, role: r, status, limit: pageSize, offset });
      setItems(res.data.items || []);
      setTotal(res.data.total || 0);
      setSelected({});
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
  }, [offset, pageSize, status, role]);

  useEffect(() => {
    const t = setTimeout(() => {
      load();
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const openApprove = (ids: string[]) => {
    setApproveTargetIds(ids);
    setApproveExpiresAt('');
    setApproveOpen(true);
  };

  const confirmApprove = async () => {
    const ids = approveTargetIds;
    if (!ids.length) return;
    const expiresIso = approveExpiresAt
      ? new Date(approveExpiresAt).toISOString()
      : null;
    setSubmitting(true);
    try {
      await Promise.all(ids.map((id) => approvalsService.approve(id, { expires_at: expiresIso })));
      toast({ title: 'Approved', description: `Approved ${ids.length} account(s)` });
      setApproveOpen(false);
      await load();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const openReject = (ids: string[]) => {
    setRejectTargetIds(ids);
    setRejectReason('');
    setRejectOpen(true);
  };

  const confirmReject = async () => {
    const ids = rejectTargetIds;
    if (!ids.length) return;
    const reason = rejectReason.trim();
    if (reason.length < 2) {
      toast({ title: 'Reason required', description: 'Please enter a rejection reason.', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      await Promise.all(ids.map((id) => approvalsService.reject(id, { reason })));
      toast({ title: 'Rejected', description: `Rejected ${ids.length} account(s)` });
      setRejectOpen(false);
      await load();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="w-full min-w-0 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Gym admin</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground truncate mt-2">Approvals</h2>
            <p className="text-muted-foreground text-sm sm:text-base mt-2 max-w-3xl">
              Review requests and approve or reject accounts.
            </p>
          </div>
          {selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => openApprove(selectedIds)} disabled={submitting}>
                <ShieldCheck className="w-4 h-4 mr-2" /> Approve selected
              </Button>
              <Button variant="destructive" onClick={() => openReject(selectedIds)} disabled={submitting}>
                <XCircle className="w-4 h-4 mr-2" /> Reject selected
              </Button>
            </div>
          )}
        </div>

        <Card className="border-border shadow-card">
          <CardHeader className="pb-3" />
          <CardContent className="space-y-4">
            <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
              <div className="relative max-w-sm flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email…" className="pl-9 bg-background" />
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                    <SelectTrigger className="w-full sm:w-[160px] bg-background"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Role</Label>
                  <Select value={role} onValueChange={(v) => setRole(v as any)}>
                    <SelectTrigger className="w-full sm:w-[160px] bg-background"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="trainer">Trainer</SelectItem>
                      <SelectItem value="member">Member</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Page size</Label>
                  <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v) as any)}>
                    <SelectTrigger className="w-full sm:w-[140px] bg-background"><SelectValue /></SelectTrigger>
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
              <div className="p-10 flex items-center justify-center gap-2 text-muted-foreground">
                <Loader2 className="w-5 h-5 animate-spin" /> Loading…
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="min-w-[1000px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[44px]">
                        <Checkbox
                          checked={items.length > 0 && items.every((u) => selected[String(u.id)])}
                          onCheckedChange={(v) => {
                            const on = Boolean(v);
                            const next: Record<string, boolean> = {};
                            items.forEach((u) => {
                              next[String(u.id)] = on;
                            });
                            setSelected(next);
                          }}
                        />
                      </TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Gym</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground py-10">
                          No requests found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      items.map((u) => (
                        <TableRow key={String(u.id)}>
                          <TableCell>
                            <Checkbox checked={Boolean(selected[String(u.id)])} onCheckedChange={(v) => setSelected((m) => ({ ...m, [String(u.id)]: Boolean(v) }))} />
                          </TableCell>
                          <TableCell className="min-w-[260px]">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-10 w-10 border border-border">
                                <AvatarImage src={u.profile_image_url || ''} alt={u.name ? `${u.name} avatar` : 'User avatar'} />
                                <AvatarFallback className="text-xs font-semibold">
                                  {(u.name || u.email || 'U').trim().slice(0, 1).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="min-w-0">
                                <div className="font-medium text-foreground truncate">{u.name || '—'}</div>
                                <div className="text-xs text-muted-foreground truncate">{u.email}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">{u.role}</Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{u.gym_name || u.gym_id || '—'}</TableCell>
                          <TableCell>
                            <Badge variant={u.approval_status === 'approved' ? 'default' : u.approval_status === 'rejected' ? 'destructive' : 'secondary'} className={u.approval_status === 'approved' ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                              {u.approval_status}
                            </Badge>
                            {u.approval_status === 'rejected' && u.rejection_reason ? (
                              <div className="text-xs text-muted-foreground mt-1 max-w-[260px] truncate" title={u.rejection_reason}>
                                {u.rejection_reason}
                              </div>
                            ) : null}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {u.created_at ? new Date(u.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button variant="outline" size="sm" onClick={() => openApprove([String(u.id)])} disabled={submitting || u.approval_status === 'approved'}>
                                Approve
                              </Button>
                              <Button variant="destructive" size="sm" onClick={() => openReject([String(u.id)])} disabled={submitting}>
                                Reject
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            )}

            {!loading && total > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
                <div className="text-sm text-muted-foreground">
                  Page <span className="font-medium text-foreground">{page}</span> of{' '}
                  <span className="font-medium text-foreground">{totalPages}</span> •{' '}
                  <span className="font-medium text-foreground">{total}</span> total
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>Prev</Button>
                  <Button variant="outline" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>Next</Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Reject account(s)</DialogTitle>
            </DialogHeader>
            <div className="space-y-2">
              <Label>Reason (required)</Label>
              <Textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} rows={4} className="bg-background resize-none" placeholder="Example: incomplete details / wrong gym / not eligible" />
              <p className="text-xs text-muted-foreground">This message will be visible as the rejection reason.</p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setRejectOpen(false)} disabled={submitting}>Cancel</Button>
              <Button variant="destructive" onClick={confirmReject} disabled={submitting}>
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Reject'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Approve account(s)</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 text-sm">
              <div className="rounded-lg border border-border bg-muted/20 p-3">
                <div className="text-xs text-muted-foreground">Registration</div>
                <div className="font-medium text-foreground mt-1">
                  {selectedTarget?.created_at ? new Date(selectedTarget.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Account expiry (optional)</Label>
                <Input
                  type="datetime-local"
                  value={approveExpiresAt}
                  onChange={(e) => setApproveExpiresAt(e.target.value)}
                  className="bg-background"
                />
                <p className="text-xs text-muted-foreground">
                  After expiry, trainer/member access is blocked until you extend the expiry.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setApproveOpen(false)} disabled={submitting}>Cancel</Button>
              <Button className="gradient-primary border-0 text-primary-foreground" onClick={confirmApprove} disabled={submitting}>
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Approve'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

