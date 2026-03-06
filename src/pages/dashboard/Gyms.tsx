import { useEffect, useState } from 'react';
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
  Building2, CheckCircle, XCircle, Plus, Pencil, Loader2, MoreHorizontal,
  Eye, Trash2, Copy, Calendar, MapPin,
} from 'lucide-react';
import { gymService, type Gym } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';

export default function Gyms() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [gymToDelete, setGymToDelete] = useState<Gym | null>(null);
  const [selected, setSelected] = useState<Gym | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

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

  useEffect(() => {
    loadGyms();
  }, []);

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

  const copyGymInfo = (gym: Gym) => {
    const text = `${gym.name}\n${gym.address || ''}\nPlan: ${gym.plan}\nStatus: ${gym.status}`;
    navigator.clipboard.writeText(text).then(() => toast({ title: 'Copied', description: 'Gym details copied to clipboard.' }));
  };

  const formatExpiry = (d: string | null | undefined) => {
    if (!d) return '—';
    try {
      return new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return d;
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">All Gyms</h2>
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

      <div className="bg-card border border-border rounded-xl shadow-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Gym Name</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Members</TableHead>
              <TableHead>Expiry</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {gyms.map((g) => (
              <TableRow key={g.id}>
                <TableCell className="font-medium text-foreground">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-primary" />
                    {g.name}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground max-w-[180px] truncate">{g.address || '—'}</TableCell>
                <TableCell><Badge variant="secondary">{g.plan || 'basic'}</Badge></TableCell>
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
        {!loading && gyms.length === 0 && (
          <div className="p-8 text-center text-muted-foreground">No gyms yet. Add one to get started.</div>
        )}
      </div>

      {/* View gym details */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" /> {selected?.name}
            </DialogTitle>
            <DialogDescription>Gym details and subscription info</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 py-2">
              <div className="flex items-start gap-3 text-sm">
                <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                <span className="text-muted-foreground">{selected.address || 'No address'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{selected.plan || 'basic'}</Badge>
                <Badge variant={selected.status === 'active' ? 'default' : 'destructive'}>
                  {selected.status || 'active'}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="w-4 h-4" />
                {formatExpiry(selected.subscription_expiry)}
                {selected.subscription_expiry ? ' (expiry)' : 'No expiry set'}
              </div>
              <div className="text-sm">Members: <strong>{selected.member_count ?? 0}</strong></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewOpen(false)}>Close</Button>
            <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => selected && (setViewOpen(false), openEdit(selected))}>
              <Pencil className="w-4 h-4 mr-2" /> Edit
            </Button>
          </DialogFooter>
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
    </DashboardLayout>
  );
}
