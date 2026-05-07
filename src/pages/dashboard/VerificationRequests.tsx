import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { gymService } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import { useNotifications } from '@/contexts/NotificationsContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Building2, CheckCircle, Download, Loader2, MapPin, Trash2, XCircle } from 'lucide-react';

type PendingGym = {
  id: string;
  name: string;
  address?: string | null;
  city?: string | null;
  plan?: string;
  status?: string;
  created_at?: string;
  created_by?: string | null;
  created_by_name?: string | null;
  created_by_email?: string | null;
  rejection_reason?: string | null;
  rejected_at?: string | null;
};

function formatSubmitted(s?: string) {
  if (!s) return '—';
  try {
    return new Date(s).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return s;
  }
}

export default function VerificationRequests() {
  const { toast } = useToast();
  const { add: addNotification } = useNotifications();
  const [pendingItems, setPendingItems] = useState<PendingGym[]>([]);
  const [rejectedItems, setRejectedItems] = useState<PendingGym[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'pending' | 'rejected' | 'all'>('pending');
  const [planFilter, setPlanFilter] = useState<'all' | 'basic' | 'pro' | 'enterprise'>('all');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'name'>('newest');
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [bulkVerifying, setBulkVerifying] = useState(false);
  const [bulkClearOpen, setBulkClearOpen] = useState(false);

  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<PendingGym | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [bulkVerifyOpen, setBulkVerifyOpen] = useState(false);

  const [profileOpen, setProfileOpen] = useState(false);
  const [profileGym, setProfileGym] = useState<PendingGym | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 20 | 50>(10);

  const load = () => {
    setLoading(true);
    setError(null);
    Promise.all([gymService.pending(), gymService.rejected()])
      .then(([pendingRes, rejectedRes]) => {
        setPendingItems(pendingRes.data ?? []);
        setRejectedItems(rejectedRes.data ?? []);
        setSelectedIds({});
      })
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const items = useMemo(() => {
    if (view === 'pending') return pendingItems;
    if (view === 'rejected') return rejectedItems;
    return [...pendingItems, ...rejectedItems];
  }, [pendingItems, rejectedItems, view]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = items;
    if (planFilter !== 'all') list = list.filter((g) => (g.plan || 'basic') === planFilter);
    if (q) {
      list = list.filter((g) => {
      const hay = [
        g.name,
        g.city,
        g.address,
        g.created_by_name,
        g.created_by_email,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
      });
    }
    if (sort === 'name') return [...list].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    if (sort === 'oldest') return [...list].sort((a, b) => ((a.created_at || '') > (b.created_at || '') ? 1 : -1));
    return [...list].sort((a, b) => ((a.created_at || '') < (b.created_at || '') ? 1 : -1));
  }, [items, query, planFilter, sort]);

  useEffect(() => {
    setPage(1);
  }, [query, view, planFilter, sort, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const selectedList = useMemo(
    () => filtered.filter((g) => selectedIds[g.id]),
    [filtered, selectedIds]
  );

  const allVisibleSelected = paged.length > 0 && paged.every((g) => selectedIds[g.id]);

  const verify = async (g: PendingGym) => {
    setVerifyingId(g.id);
    try {
      const res = await gymService.verify(g.id);
      toast({ title: 'Gym verified', description: res.data?.message || `"${g.name}" is now verified.` });
      addNotification({
        title: 'Gym verified',
        message: `Verified "${g.name}". It will now appear under Trusted Partners.`,
        type: 'verification',
        priority: 'normal',
        href: '/dashboard/gyms',
      });
      load();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setVerifyingId(null);
    }
  };

  const openReject = (g: PendingGym) => {
    setRejectTarget(g);
    setRejectReason('');
    setRejectOpen(true);
  };

  const submitReject = async () => {
    if (!rejectTarget) return;
    setRejectingId(rejectTarget.id);
    try {
      const res = await gymService.reject(rejectTarget.id, { reason: rejectReason.trim() || undefined });
      toast({ title: 'Request rejected', description: res.data?.message || 'Gym request rejected.' });
      addNotification({
        title: 'Verification request rejected',
        message: `Rejected "${rejectTarget.name}". Reason: ${rejectReason.trim() || '—'}`,
        type: 'verification',
        priority: 'high',
        href: '/dashboard/verification-requests',
      });
      setRejectOpen(false);
      setRejectTarget(null);
      setRejectReason('');
      load();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setRejectingId(null);
    }
  };

  const exportCsv = () => {
    const rows = filtered.map((g) => ({
      id: g.id,
      name: g.name,
      owner_name: g.created_by_name || '',
      owner_email: g.created_by_email || '',
      plan: g.plan || 'basic',
      status: g.status || 'active',
      city: g.city || '',
      address: g.address || '',
      submitted_at: g.created_at || '',
    }));
    const header = Object.keys(rows[0] || { id: '' }).join(',');
    const esc = (v: unknown) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const lines = rows.map((r) => Object.values(r).map(esc).join(','));
    const csv = [header, ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `verification-requests-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const bulkVerify = async () => {
    if (selectedList.length === 0) return;
    setBulkVerifying(true);
    try {
      // Verify sequentially to keep backend load predictable and show accurate status.
      for (const g of selectedList) {
        await gymService.verify(g.id);
      }
      toast({
        title: 'Bulk verification complete',
        description: `Verified ${selectedList.length} gym${selectedList.length === 1 ? '' : 's'}.`,
      });
      addNotification({
        title: 'Bulk verification complete',
        message: `Verified ${selectedList.length} gym${selectedList.length === 1 ? '' : 's'} from the approval queue.`,
        type: 'verification',
        priority: 'normal',
        href: '/dashboard/gyms',
      });
      setBulkVerifyOpen(false);
      load();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setBulkVerifying(false);
    }
  };

  const openProfile = (g: PendingGym) => {
    setProfileGym(g);
    setProfileOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0 space-y-4 sm:space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground truncate">Verification requests</h2>
            <p className="text-muted-foreground text-sm sm:text-base">
              Verify gyms to publish them on the website under <span className="font-medium text-foreground">Trusted Partners</span>.
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              <Link to="/dashboard/gyms" className="text-primary hover:underline">Manage all gyms</Link>
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <Badge variant="secondary">
              {loading ? 'Loading…' : `${pendingItems.length} pending • ${rejectedItems.length} rejected`}
            </Badge>
            <Button variant="outline" onClick={exportCsv} disabled={loading || filtered.length === 0}>
              <Download className="w-4 h-4 mr-2" /> Export CSV
            </Button>
            <Button variant="outline" onClick={load} disabled={loading}>
              Refresh
            </Button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
          <div className="flex-1 min-w-0">
            <Label className="sr-only">Search</Label>
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by gym, owner, city, email…" className="bg-card" />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={view} onValueChange={(v) => setView(v as any)}>
              <SelectTrigger className="w-full sm:w-[170px] bg-card">
                <SelectValue placeholder="View" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="all">All</SelectItem>
              </SelectContent>
            </Select>
            <Select value={planFilter} onValueChange={(v) => setPlanFilter(v as any)}>
              <SelectTrigger className="w-full sm:w-[170px] bg-card">
                <SelectValue placeholder="Plan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All plans</SelectItem>
                <SelectItem value="basic">Basic</SelectItem>
                <SelectItem value="pro">Pro</SelectItem>
                <SelectItem value="enterprise">Enterprise</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sort} onValueChange={(v) => setSort(v as any)}>
              <SelectTrigger className="w-full sm:w-[180px] bg-card">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest first</SelectItem>
                <SelectItem value="oldest">Oldest first</SelectItem>
                <SelectItem value="name">Gym name (A–Z)</SelectItem>
              </SelectContent>
            </Select>
            <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v) as 10 | 20 | 50)}>
              <SelectTrigger className="w-full sm:w-[150px] bg-card">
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

        {selectedList.length > 0 && (
          <div className="rounded-xl border border-border bg-card shadow-card p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{selectedList.length}</span> selected
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                className="gradient-primary border-0 text-primary-foreground"
                onClick={() => setBulkVerifyOpen(true)}
                disabled={bulkVerifying || loading}
              >
                <CheckCircle className="w-4 h-4 mr-2" /> Verify selected
              </Button>
              <Button variant="outline" onClick={() => setSelectedIds({})} disabled={bulkVerifying}>
                Clear selection
              </Button>
              <Button variant="destructive" onClick={() => setBulkClearOpen(true)} disabled={bulkVerifying}>
                <Trash2 className="w-4 h-4 mr-2" /> Remove from list
              </Button>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="bg-card border border-border rounded-xl shadow-card overflow-x-auto max-w-full">
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[48px]">
                  <Checkbox
                    checked={allVisibleSelected}
                    onCheckedChange={(checked) => {
                      const next = Boolean(checked);
                      const map: Record<string, boolean> = {};
                      setSelectedIds((prev) => {
                        const out = { ...prev };
                        paged.forEach((g) => { out[g.id] = next; });
                        return out;
                      });
                    }}
                    aria-label="Select all visible"
                  />
                </TableHead>
                <TableHead>Gym</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>State</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                    <span className="inline-flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading requests…</span>
                  </TableCell>
                </TableRow>
              )}

              {!loading && paged.map((g) => (
                <TableRow key={g.id}>
                  <TableCell>
                    <Checkbox
                      checked={!!selectedIds[g.id]}
                      onCheckedChange={(checked) => setSelectedIds((prev) => ({ ...prev, [g.id]: Boolean(checked) }))}
                      aria-label={`Select ${g.name}`}
                    />
                  </TableCell>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-primary" />
                      <div className="min-w-0">
                        <div className="truncate text-foreground">{g.name}</div>
                        <div className="text-xs text-muted-foreground truncate">Plan: {g.plan || 'basic'} • Status: {g.status || 'active'}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    <div className="min-w-0">
                      <div className="truncate">{g.created_by_name || 'Gym owner'}</div>
                      <div className="text-xs truncate">{g.created_by_email || '—'}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground max-w-[240px] truncate">
                    <span className="inline-flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary" />
                      <span className="truncate">{g.city || g.address || '—'}</span>
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatSubmitted(g.created_at)}</TableCell>
                  <TableCell>
                    {g.rejected_at ? (
                      <Badge variant="destructive">Rejected</Badge>
                    ) : (
                      <Badge variant="secondary">Pending</Badge>
                    )}
                    {g.rejected_at && g.rejection_reason && (
                      <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        Reason: {g.rejection_reason}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => openProfile(g)}>
                        View
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openReject(g)}
                        disabled={verifyingId === g.id || rejectingId === g.id}
                      >
                        <XCircle className="w-4 h-4 mr-2 text-destructive" /> Reject
                      </Button>
                      <Button
                        size="sm"
                        className="gradient-primary border-0 text-primary-foreground"
                        onClick={() => verify(g)}
                        disabled={verifyingId === g.id || rejectingId === g.id}
                      >
                        {verifyingId === g.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CheckCircle className="w-4 h-4 mr-2" /> Verify</>}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}

              {!loading && filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                    {items.length === 0 ? 'No pending requests.' : 'No matches for your search.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {!loading && filtered.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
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
      </div>

      <Dialog open={bulkVerifyOpen} onOpenChange={setBulkVerifyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Verify selected gyms</DialogTitle>
            <DialogDescription>
              This will verify <span className="font-medium text-foreground">{selectedList.length}</span> gym{selectedList.length === 1 ? '' : 's'} and publish them under Trusted Partners.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkVerifyOpen(false)} disabled={bulkVerifying}>Cancel</Button>
            <Button className="gradient-primary border-0 text-primary-foreground" onClick={bulkVerify} disabled={bulkVerifying}>
              {bulkVerifying ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={bulkClearOpen} onOpenChange={setBulkClearOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove selected from view</DialogTitle>
            <DialogDescription>
              This only clears your selection locally. It does not change backend data.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkClearOpen(false)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => {
                const ids = new Set(selectedList.map((g) => g.id));
                setItems((prev) => prev.filter((g) => !ids.has(g.id)));
                setSelectedIds({});
                setBulkClearOpen(false);
              }}
            >
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={rejectOpen}
        onOpenChange={(open) => {
          setRejectOpen(open);
          if (!open) {
            setRejectTarget(null);
            setRejectReason('');
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject verification request</DialogTitle>
            <DialogDescription>
              This keeps the gym unverified and stores the reason for audit/reference.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label>Reason (optional)</Label>
            <Input
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="E.g. Incomplete address / duplicate listing / needs documents"
            />
            <p className="text-xs text-muted-foreground">
              Gym: <span className="font-medium text-foreground">{rejectTarget?.name || '—'}</span>
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={submitReject} disabled={!rejectTarget || rejectingId === rejectTarget?.id}>
              {rejectingId === rejectTarget?.id ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={profileOpen} onOpenChange={(open) => { setProfileOpen(open); if (!open) setProfileGym(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Gym profile</DialogTitle>
            <DialogDescription>Review the request before approving or rejecting.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Gym</span>
              <span className="font-medium text-foreground text-right">{profileGym?.name || '—'}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Owner</span>
              <span className="text-right">
                <span className="font-medium text-foreground">{profileGym?.created_by_name || '—'}</span>
                <span className="block text-xs text-muted-foreground">{profileGym?.created_by_email || '—'}</span>
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Location</span>
              <span className="text-right">{profileGym?.city || profileGym?.address || '—'}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Plan</span>
              <span className="text-right">{profileGym?.plan || 'basic'}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Submitted</span>
              <span className="text-right">{formatSubmitted(profileGym?.created_at)}</span>
            </div>
            {profileGym?.rejected_at && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3">
                <div className="font-semibold text-destructive">Rejected</div>
                <div className="text-xs text-muted-foreground mt-1">Rejected at: {formatSubmitted(profileGym.rejected_at)}</div>
                <div className="text-sm text-muted-foreground mt-2">Reason: {profileGym.rejection_reason || '—'}</div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" asChild>
              <Link to="/dashboard/gyms">Open gyms</Link>
            </Button>
            <Button variant="outline" onClick={() => { if (profileGym) openReject(profileGym); }}>
              Reject
            </Button>
            <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => { if (profileGym) verify(profileGym); setProfileOpen(false); }}>
              Verify
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

