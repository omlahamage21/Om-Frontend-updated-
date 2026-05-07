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
  Building2, Plus, Pencil, Loader2, MoreHorizontal,
  Eye, Trash2, Copy, Calendar, MapPin, Users, CreditCard,
  Fingerprint, XCircle, CheckCircle,
} from 'lucide-react';
import { gymService, type Gym } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';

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
};

export default function Gyms() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [pendingGyms, setPendingGyms] = useState<PendingGym[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingLoading, setPendingLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingError, setPendingError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [gymToDelete, setGymToDelete] = useState<Gym | null>(null);
  const [selected, setSelected] = useState<Gym | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const { toast } = useToast();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<PendingGym | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Professional list controls
  const [query, setQuery] = useState('');
  const [planFilter, setPlanFilter] = useState<'all' | 'basic' | 'pro' | 'enterprise'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [verifyFilter, setVerifyFilter] = useState<'all' | 'verified' | 'pending'>('all');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'name'>('newest');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 20 | 50>(10);

  const [form, setForm] = useState({
    name: '',
    address: '',
    plan: 'basic',
    status: 'active',
    subscription_expiry: '',
  });

  const loadGyms = () => {
    setLoading(true);
    setError(null);
    gymService
      .list()
      .then((res) => setGyms(res.data))
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  const loadPending = () => {
    setPendingLoading(true);
    setPendingError(null);
    gymService
      .pending()
      .then((res) => setPendingGyms(res.data ?? []))
      .catch((err) => setPendingError(getApiErrorMessage(err)))
      .finally(() => setPendingLoading(false));
  };

  useEffect(() => {
    loadGyms();
    loadPending();
  }, []);

  const filteredGyms = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = gyms;
    if (planFilter !== 'all') list = list.filter((g) => (g.plan || 'basic') === planFilter);
    if (statusFilter !== 'all') list = list.filter((g) => (g.status || 'active') === statusFilter);
    if (verifyFilter === 'verified') list = list.filter((g) => g.is_verified !== false);
    if (verifyFilter === 'pending') list = list.filter((g) => g.is_verified === false);
    if (q) {
      list = list.filter((g) => {
        const hay = `${g.name} ${g.address || ''} ${g.plan || ''} ${g.status || ''}`.toLowerCase();
        return hay.includes(q);
      });
    }
    if (sort === 'name') return [...list].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    if (sort === 'oldest') return [...list].reverse();
    return list; // newest (already sorted by API)
  }, [gyms, planFilter, statusFilter, verifyFilter, query, sort]);

  useEffect(() => {
    setPage(1);
  }, [query, planFilter, statusFilter, verifyFilter, sort, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredGyms.length / pageSize));
  const pagedGyms = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredGyms.slice(start, start + pageSize);
  }, [filteredGyms, page, pageSize]);

  const openCreate = () => {
    setForm({ name: '', address: '', plan: 'basic', status: 'active', subscription_expiry: '' });
    setCreateOpen(true);
  };

  const openEdit = (gym: Gym) => {
    setSelected(gym);
    setForm({
      name: gym.name,
      address: gym.address || '',
      plan: gym.plan || 'basic',
      status: gym.status || 'active',
      subscription_expiry: gym.subscription_expiry ? gym.subscription_expiry.slice(0, 10) : '',
    });
    setEditOpen(true);
  };

  const handleCreate = () => {
    if (!form.name.trim()) {
      toast({ title: 'Validation', description: 'Gym name is required', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    gymService
      .create({
        name: form.name.trim(),
        address: form.address.trim() || undefined,
        plan: form.plan,
        status: form.status,
        subscription_expiry: form.subscription_expiry || undefined,
      })
      .then(() => {
        toast({ title: 'Success', description: 'Gym created successfully.' });
        setCreateOpen(false);
        loadGyms();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setSubmitting(false));
  };

  const handleUpdate = () => {
    if (!selected) return;
    if (!form.name.trim()) {
      toast({ title: 'Validation', description: 'Gym name is required', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    gymService
      .update(selected.id, {
        name: form.name.trim(),
        address: form.address.trim() || '',
        plan: form.plan,
        status: form.status,
        subscription_expiry: form.subscription_expiry || undefined,
      })
      .then(() => {
        toast({ title: 'Success', description: 'Gym updated successfully.' });
        setEditOpen(false);
        setSelected(null);
        loadGyms();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setSubmitting(false));
  };

  const toggleStatus = (gym: Gym) => {
    const next = gym.status === 'active' ? 'suspended' : 'active';
    gymService
      .update(gym.id, { status: next })
      .then(() => {
        toast({ title: 'Success', description: `Gym ${next === 'active' ? 'activated' : 'suspended'}.` });
        loadGyms();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }));
  };

  const verifyGym = async (gym: { id: string; name?: string }) => {
    setVerifyingId(gym.id);
    try {
      const res = await gymService.verify(gym.id);
      toast({ title: 'Gym verified', description: res.data?.message || `"${gym.name || 'Gym'}" is now verified.` });
      loadGyms();
      loadPending();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setVerifyingId(null);
    }
  };

  const openReject = (gym: PendingGym) => {
    setRejectTarget(gym);
    setRejectReason('');
    setRejectOpen(true);
  };

  const submitReject = async () => {
    if (!rejectTarget) return;
    setRejectingId(rejectTarget.id);
    try {
      const res = await gymService.reject(rejectTarget.id, { reason: rejectReason.trim() || undefined });
      toast({ title: 'Request rejected', description: res.data?.message || 'Gym request rejected.' });
      setRejectOpen(false);
      setRejectTarget(null);
      setRejectReason('');
      loadGyms();
      loadPending();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setRejectingId(null);
    }
  };

  const handleDelete = () => {
    if (!gymToDelete) return;
    setDeleting(true);
    gymService
      .delete(gymToDelete.id)
      .then(() => {
        toast({ title: 'Success', description: 'Gym deleted.' });
        setDeleteOpen(false);
        setGymToDelete(null);
        loadGyms();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setDeleting(false));
  };

  const formatExpiry = (d: string | null | undefined) => {
    if (!d) return '—';
    try {
      return new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return d;
    }
  };

  const formatDate = (s: string | undefined) =>
    s ? new Date(s).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

  const getSubscriptionStatus = (gym: Gym) => {
    if (gym.status === 'suspended') return { label: 'Suspended', variant: 'destructive' as const };
    if (!gym.subscription_expiry) return { label: 'Active', variant: 'default' as const };
    const d = new Date(gym.subscription_expiry);
    if (d < new Date()) return { label: 'Overdue', variant: 'destructive' as const };
    const in30 = new Date();
    in30.setDate(in30.getDate() + 30);
    if (d <= in30) return { label: 'Expiring soon', variant: 'secondary' as const };
    return { label: 'Active', variant: 'default' as const };
  };

  const copyGymInfo = (gym: Gym) => {
    const created = gym.created_at ? `\nCreated: ${formatDate(gym.created_at)}` : '';
    const verifiedLabel = gym.is_verified === false ? 'No (pending)' : 'Yes';
    const text = `Gym ID: ${gym.id}\nName: ${gym.name}\nAddress: ${gym.address || '—'}\nPlan: ${gym.plan || 'basic'}\nStatus: ${gym.status || 'active'}\nVerified: ${verifiedLabel}\nSubscription expiry: ${formatExpiry(gym.subscription_expiry)}\nMembers: ${gym.member_count ?? 0}${created}`;
    navigator.clipboard.writeText(text).then(() => toast({ title: 'Copied', description: 'Gym details copied to clipboard.' }));
  };

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 sm:mb-6">
        <div className="min-w-0">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground truncate">All Gyms</h2>
          <p className="text-muted-foreground text-sm">Manage gym accounts, plans and status</p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <Button onClick={openCreate} className="gradient-primary border-0 text-primary-foreground">
            <Plus className="w-4 h-4 mr-2" /> Add Gym
          </Button>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Gym</DialogTitle>
              <DialogDescription>Add a new gym to the platform.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Gym name"
                />
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Input
                  value={form.address}
                  onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                  placeholder="Address"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Plan</Label>
                  <Select value={form.plan} onValueChange={(v) => setForm((f) => ({ ...f, plan: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basic">Basic</SelectItem>
                      <SelectItem value="pro">Pro</SelectItem>
                      <SelectItem value="enterprise">Enterprise</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Subscription expiry</Label>
                  <Input
                    type="date"
                    value={form.subscription_expiry}
                    onChange={(e) => setForm((f) => ({ ...f, subscription_expiry: e.target.value }))}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-muted-foreground mb-4">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading gyms…
        </div>
      )}
      {error && (
        <p className="text-destructive text-sm mb-4">{error}</p>
      )}

      {/* Filters + paging */}
      <div className="mb-4 sm:mb-6 flex flex-col lg:flex-row gap-3 lg:items-center">
        <div className="flex-1 min-w-0">
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search gyms (name, address, plan, status)..." className="bg-card" />
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Select value={verifyFilter} onValueChange={(v) => setVerifyFilter(v as any)}>
            <SelectTrigger className="w-full sm:w-[160px] bg-card"><SelectValue placeholder="Verification" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="verified">Verified</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
          <Select value={planFilter} onValueChange={(v) => setPlanFilter(v as any)}>
            <SelectTrigger className="w-full sm:w-[150px] bg-card"><SelectValue placeholder="Plan" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All plans</SelectItem>
              <SelectItem value="basic">Basic</SelectItem>
              <SelectItem value="pro">Pro</SelectItem>
              <SelectItem value="enterprise">Enterprise</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
            <SelectTrigger className="w-full sm:w-[150px] bg-card"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => setSort(v as any)}>
            <SelectTrigger className="w-full sm:w-[170px] bg-card"><SelectValue placeholder="Sort" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
              <SelectItem value="name">Name (A–Z)</SelectItem>
            </SelectContent>
          </Select>
          <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v) as 10 | 20 | 50)}>
            <SelectTrigger className="w-full sm:w-[140px] bg-card"><SelectValue placeholder="Page size" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10 / page</SelectItem>
              <SelectItem value="20">20 / page</SelectItem>
              <SelectItem value="50">50 / page</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Verification requests summary (link to dedicated page) */}
      <div className="mb-5 sm:mb-6 rounded-xl border border-border bg-card shadow-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">
              {pendingLoading ? 'Loading…' : `${pendingGyms.length} pending`}
            </Badge>
            <h3 className="font-display text-base sm:text-lg font-bold text-foreground">Verification requests</h3>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Approve newly registered gyms. Verified gyms are published on the website under Trusted Partners.
          </p>
          {pendingError && <p className="text-destructive text-sm mt-2">{pendingError}</p>}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadPending} disabled={pendingLoading}>
            Refresh
          </Button>
          <Button asChild className="gradient-primary border-0 text-primary-foreground">
            <Link to="/dashboard/verification-requests">Open queue</Link>
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-card overflow-x-auto max-w-full">
        <Table className="min-w-[640px]">
          <TableHeader>
            <TableRow>
              <TableHead>Gym Name</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Verified</TableHead>
              <TableHead>Members</TableHead>
              <TableHead>Expiry</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagedGyms.map((g) => (
              <TableRow key={g.id}>
                <TableCell className="font-medium text-foreground">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg overflow-hidden border border-border bg-card flex items-center justify-center shrink-0">
                      {g.logo_url ? (
                        <img src={g.logo_url} alt="" className="w-full h-full object-cover" loading="lazy" />
                      ) : (
                        <Building2 className="w-4 h-4 text-primary" />
                      )}
                    </div>
                    {g.name}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground max-w-[180px] truncate">{g.address || '—'}</TableCell>
                <TableCell><Badge variant="secondary">{g.plan || 'basic'}</Badge></TableCell>
                <TableCell>
                  <Badge
                    variant={g.is_verified === false ? 'secondary' : 'default'}
                    className={g.is_verified === false ? '' : 'gradient-primary border-0 text-primary-foreground'}
                  >
                    {g.is_verified === false ? 'Pending' : 'Verified'}
                  </Badge>
                </TableCell>
                <TableCell>{g.member_count ?? 0}</TableCell>
                <TableCell className="text-muted-foreground">{formatExpiry(g.subscription_expiry)}</TableCell>
                <TableCell>
                  <Badge
                    variant={g.status === 'active' ? 'default' : 'destructive'}
                    className={g.status === 'active' ? 'gradient-primary border-0 text-primary-foreground' : ''}
                  >
                    {g.status || 'active'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => { setSelected(g); setViewOpen(true); }}>
                        <Eye className="w-4 h-4 mr-2" /> View details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => openEdit(g)}>
                        <Pencil className="w-4 h-4 mr-2" /> Edit
                      </DropdownMenuItem>
                      {g.is_verified === false && (
                        <DropdownMenuItem onClick={() => verifyGym(g)}>
                          <CheckCircle className="w-4 h-4 mr-2 text-primary" /> Verify gym
                        </DropdownMenuItem>
                      )}
                      {g.is_verified === false && (
                        <DropdownMenuItem onClick={() => openReject({ id: g.id, name: g.name, address: g.address ?? null })}>
                          <XCircle className="w-4 h-4 mr-2 text-destructive" /> Reject request
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      {g.status === 'active' ? (
                        <DropdownMenuItem onClick={() => toggleStatus(g)}>
                          <XCircle className="w-4 h-4 mr-2 text-destructive" /> Suspend gym
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem onClick={() => toggleStatus(g)}>
                          <CheckCircle className="w-4 h-4 mr-2 text-primary" /> Activate gym
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => copyGymInfo(g)}>
                        <Copy className="w-4 h-4 mr-2" /> Copy details
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => { setGymToDelete(g); setDeleteOpen(true); }}
                      >
                        <Trash2 className="w-4 h-4 mr-2" /> Delete gym
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {!loading && filteredGyms.length === 0 && (
          <div className="p-8 text-center text-muted-foreground">No gyms yet. Add one to get started.</div>
        )}
      </div>

      {/* Pagination */}
      {!loading && filteredGyms.length > 0 && (
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-sm text-muted-foreground">
            Page <span className="font-medium text-foreground">{page}</span> of{' '}
            <span className="font-medium text-foreground">{totalPages}</span> •{' '}
            <span className="font-medium text-foreground">{filteredGyms.length}</span> total
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>Prev</Button>
            <Button variant="outline" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>Next</Button>
          </div>
        </div>
      )}

      {/* View gym details — full details popup */}
      <Dialog open={viewOpen} onOpenChange={(open) => { setViewOpen(open); if (!open) setSelected(null); }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-hidden flex flex-col p-6">
          <div className="flex flex-col gap-4 min-h-0 flex-1 overflow-hidden">
            {selected ? (
              <>
                <DialogHeader className="shrink-0 text-left">
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-2xl font-semibold text-primary">
                      {selected.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <DialogTitle className="text-xl truncate">{selected.name}</DialogTitle>
                      <DialogDescription className="line-clamp-2 text-left">
                        {selected.address || 'No address set'}
                      </DialogDescription>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Badge
                          variant={selected.is_verified === false ? 'secondary' : 'default'}
                          className={selected.is_verified === false ? '' : 'gradient-primary border-0 text-primary-foreground'}
                        >
                          {selected.is_verified === false ? 'Pending verification' : 'Verified'}
                        </Badge>
                        <Badge variant="secondary" className="capitalize">{selected.plan || 'basic'}</Badge>
                        <Badge variant={selected.status === 'active' ? 'default' : 'destructive'}>
                          {selected.status || 'active'}
                        </Badge>
                        <Badge variant={getSubscriptionStatus(selected).variant}>
                          {getSubscriptionStatus(selected).label}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </DialogHeader>
                <div className="min-h-[240px] overflow-y-auto border-t border-b py-4 space-y-6">
                  <section>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-2">
                      <Fingerprint className="w-3.5 h-3.5" /> Identity
                    </h4>
                    <dl className="grid gap-2 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground shrink-0">Gym ID</dt>
                        <dd className="font-mono text-right break-all">{selected.id}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground shrink-0">Name</dt>
                        <dd className="font-medium text-right">{selected.name}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground shrink-0">Address</dt>
                        <dd className="text-right">{selected.address || '—'}</dd>
                      </div>
                    </dl>
                  </section>
                  <section>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-2">
                      <CreditCard className="w-3.5 h-3.5" /> Plan & status
                    </h4>
                    <dl className="grid gap-2 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground shrink-0">Plan</dt>
                        <dd className="capitalize text-right">{selected.plan || 'basic'}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground shrink-0">Status</dt>
                        <dd className="capitalize text-right">{selected.status || 'active'}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground shrink-0">Subscription expiry</dt>
                        <dd className="text-right">{formatExpiry(selected.subscription_expiry)}</dd>
                      </div>
                    </dl>
                  </section>
                  <section>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-2">
                      <Users className="w-3.5 h-3.5" /> Members & account
                    </h4>
                    <dl className="grid gap-2 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground shrink-0">Member count</dt>
                        <dd className="text-right font-medium">{selected.member_count ?? 0}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground shrink-0">Created</dt>
                        <dd className="text-right">{formatDate(selected.created_at)}</dd>
                      </div>
                    </dl>
                  </section>
                </div>
                <DialogFooter className="shrink-0 gap-2 sm:gap-0 pt-4 border-0">
                  <Button variant="outline" onClick={() => setViewOpen(false)}>Close</Button>
                  <Button variant="outline" size="sm" onClick={() => copyGymInfo(selected)}>
                    <Copy className="w-4 h-4 mr-2" /> Copy
                  </Button>
                  <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => { setViewOpen(false); openEdit(selected); }}>
                    <Pencil className="w-4 h-4 mr-2" /> Edit gym
                  </Button>
                  <Button variant="destructive" onClick={() => { setViewOpen(false); setGymToDelete(selected); setDeleteOpen(true); }}>
                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                  </Button>
                </DialogFooter>
              </>
            ) : (
              <div className="py-8 text-center text-muted-foreground">No gym selected.</div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={deleteOpen} onOpenChange={(open) => { setDeleteOpen(open); if (!open) setGymToDelete(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete gym</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{gymToDelete?.name}&quot;? This cannot be undone. Members and data linked to this gym may need to be reassigned.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Trash2 className="w-4 h-4 mr-2" /> Delete</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject dialog */}
      <Dialog open={rejectOpen} onOpenChange={(open) => { setRejectOpen(open); if (!open) { setRejectTarget(null); setRejectReason(''); } }}>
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
            <Button
              variant="destructive"
              onClick={submitReject}
              disabled={!rejectTarget || rejectingId === rejectTarget?.id}
            >
              {rejectingId === rejectTarget?.id ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Gym</DialogTitle>
            <DialogDescription>Update gym details and subscription.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Gym name"
              />
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Input
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                placeholder="Address"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Plan</Label>
                <Select value={form.plan} onValueChange={(v) => setForm((f) => ({ ...f, plan: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="basic">Basic</SelectItem>
                    <SelectItem value="pro">Pro</SelectItem>
                    <SelectItem value="enterprise">Enterprise</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Subscription expiry</Label>
              <Input
                type="date"
                value={form.subscription_expiry}
                onChange={(e) => setForm((f) => ({ ...f, subscription_expiry: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdate} disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </DashboardLayout>
  );
}
