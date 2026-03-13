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
import { Switch } from '@/components/ui/switch';
import {
  Pencil, Loader2, Users, MoreHorizontal, Eye, UserX, UserCheck, Copy,
  UserCog, GraduationCap, Crown, Search, Trash2, Mail, Building2, Shield,
  Calendar, Fingerprint,   CheckCircle,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { userService, gymService, type PlatformUser, type Gym } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';

const roleLabels: Record<string, string> = {
  master_admin: 'Master Admin',
  gym_admin: 'Gym Admin',
  trainer: 'Trainer',
  member: 'Member',
};

export default function PlatformUsers() {
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState<string>('');
  const [filterGymId, setFilterGymId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<PlatformUser | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState<{ role: string; gym_id: string; is_active: boolean }>({
    role: 'member',
    gym_id: '',
    is_active: true,
  });
  const { toast } = useToast();

  const loadUsers = () => {
    setLoading(true);
    const params: { role?: string; gym_id?: string } = {};
    if (filterRole) params.role = filterRole;
    if (filterGymId) params.gym_id = filterGymId;
    userService
      .list(params)
      .then((res) => setUsers(res.data))
      .catch((err) => {
        toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
        setUsers([]);
      })
      .finally(() => setLoading(false));
  };

  const loadGyms = () => {
    gymService.list().then((res) => setGyms(res.data)).catch(() => setGyms([]));
  };

  useEffect(() => {
    loadUsers();
  }, [filterRole, filterGymId]);

  useEffect(() => {
    loadGyms();
  }, []);

  const openEdit = (u: PlatformUser) => {
    setSelected(u);
    setForm({
      role: u.role,
      gym_id: u.gym_id || '',
      is_active: u.is_active !== false,
    });
    setEditOpen(true);
  };

  const handleSave = () => {
    if (!selected) return;
    setSubmitting(true);
    userService
      .update(selected.id, {
        role: form.role,
        gym_id: form.gym_id || null,
        is_active: form.is_active,
      })
      .then(() => {
        toast({ title: 'Success', description: 'User updated.' });
        setEditOpen(false);
        setSelected(null);
        loadUsers();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setSubmitting(false));
  };

  const toggleActive = (u: PlatformUser) => {
    const nextActive = u.is_active === false;
    userService
      .update(u.id, { role: u.role, gym_id: u.gym_id || null, is_active: nextActive })
      .then(() => {
        toast({ title: 'Success', description: nextActive ? 'User activated.' : 'User deactivated.' });
        loadUsers();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }));
  };

  const copyUserInfo = (u: PlatformUser) => {
    const text = `User ID: ${u.id}\nName: ${u.name}\nEmail: ${u.email}\nRole: ${roleLabels[u.role]}\nGym: ${u.gym_name || '—'}\nStatus: ${u.is_active !== false ? 'Active' : 'Inactive'}${u.created_at ? `\nCreated: ${new Date(u.created_at).toLocaleString()}` : ''}${u.updated_at ? `\nUpdated: ${new Date(u.updated_at).toLocaleString()}` : ''}`;
    navigator.clipboard.writeText(text).then(() => toast({ title: 'Copied', description: 'User details copied.' }));
  };

  const handleDelete = () => {
    if (!selected) return;
    setDeleting(true);
    userService
      .delete(selected.id)
      .then(() => {
        toast({ title: 'Success', description: 'User deleted.' });
        setDeleteOpen(false);
        setViewOpen(false);
        setSelected(null);
        loadUsers();
      })
      .catch((err) => {
        toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
      })
      .finally(() => setDeleting(false));
  };

  const formatDate = (s: string | undefined) =>
    s ? new Date(s).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
  const { user: currentUser } = useAuth();
  const isCurrentUser = (u: PlatformUser) => currentUser?.id != null && String(currentUser.id) === String(u.id);

  const filteredUsers = searchQuery.trim()
    ? users.filter(
        (u) =>
          u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          u.email?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : users;

  const countByRole = (role: string) => users.filter((u) => u.role === role).length;
  const activeCount = users.filter((u) => u.is_active !== false).length;

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0 space-y-6">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">Platform Users</h2>
          <p className="text-muted-foreground text-sm mt-1">Manage roles, gym assignment and account status</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          <div className="bg-card border border-border rounded-xl p-4 shadow-card">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{users.length}</p>
                <p className="text-xs text-muted-foreground">Total users</p>
              </div>
            </div>
          </div>
          <div className="bg-card border border-border rounded-xl p-4 shadow-card">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <UserCheck className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{activeCount}</p>
                <p className="text-xs text-muted-foreground">Active</p>
              </div>
            </div>
          </div>
          <div className="bg-card border border-border rounded-xl p-4 shadow-card">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-amber-500/10 p-2">
                <UserCog className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{countByRole('master_admin') + countByRole('gym_admin')}</p>
                <p className="text-xs text-muted-foreground">Admins</p>
              </div>
            </div>
          </div>
          <div className="bg-card border border-border rounded-xl p-4 shadow-card">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-500/10 p-2">
                <GraduationCap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{countByRole('trainer')}</p>
                <p className="text-xs text-muted-foreground">Trainers</p>
              </div>
            </div>
          </div>
          <div className="bg-card border border-border rounded-xl p-4 shadow-card col-span-2 sm:col-span-1">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-emerald-500/10 p-2">
                <Crown className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{countByRole('member')}</p>
                <p className="text-xs text-muted-foreground">Members</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-card border border-border rounded-xl p-4 shadow-card">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 sm:items-end flex-wrap">
            <div className="flex-1 min-w-0 sm:min-w-[200px]">
              <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-full max-w-md"
                />
              </div>
            </div>
            <div className="w-full sm:w-auto">
              <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Role</Label>
              <Select value={filterRole || 'all'} onValueChange={(v) => setFilterRole(v === 'all' ? '' : v)}>
                <SelectTrigger className="w-full sm:w-[160px]">
                  <SelectValue placeholder="All roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All roles</SelectItem>
                  <SelectItem value="master_admin">Master Admin</SelectItem>
                  <SelectItem value="gym_admin">Gym Admin</SelectItem>
                  <SelectItem value="trainer">Trainer</SelectItem>
                  <SelectItem value="member">Member</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-full sm:w-auto">
              <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Gym</Label>
              <Select value={filterGymId || 'all'} onValueChange={(v) => setFilterGymId(v === 'all' ? '' : v)}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="All gyms" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All gyms</SelectItem>
                  {gyms.map((g) => (
                    <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground bg-card border border-border rounded-xl">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading users…
          </div>
        )}

        {!loading && (
          <div className="bg-card border border-border rounded-xl shadow-card overflow-x-auto max-w-full">
            <Table className="min-w-[640px]">
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Gym</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium text-foreground">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    {u.name}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{u.email}</TableCell>
                <TableCell><Badge variant="secondary">{roleLabels[u.role] || u.role}</Badge></TableCell>
                <TableCell className="text-muted-foreground">{u.gym_name || '—'}</TableCell>
                <TableCell>
                  <Badge variant={u.is_active !== false ? 'default' : 'destructive'} className={u.is_active !== false ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                    {u.is_active !== false ? 'Active' : 'Inactive'}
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
                      <DropdownMenuItem onClick={() => { setSelected(u); setViewOpen(true); }}>
                        <Eye className="w-4 h-4 mr-2" /> View details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => openEdit(u)}>
                        <Pencil className="w-4 h-4 mr-2" /> Edit user
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {u.is_active !== false ? (
                        <DropdownMenuItem onClick={() => toggleActive(u)}>
                          <UserX className="w-4 h-4 mr-2 text-destructive" /> Deactivate
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem onClick={() => toggleActive(u)}>
                          <UserCheck className="w-4 h-4 mr-2 text-primary" /> Activate
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => copyUserInfo(u)}>
                        <Copy className="w-4 h-4 mr-2" /> Copy details
                      </DropdownMenuItem>
                      {!isCurrentUser(u) && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => { setSelected(u); setDeleteOpen(true); }}
                          >
                            <Trash2 className="w-4 h-4 mr-2" /> Delete user
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
            {!loading && filteredUsers.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">
                {users.length === 0 ? 'No users match the filters.' : 'No users match the search.'}
              </div>
            )}
          </div>
        )}

      {/* View user details — professional popup */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden">
          {selected && (
            <>
              <div className="bg-muted/40 px-6 py-6 border-b border-border">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-2xl font-bold shrink-0">
                    {selected.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <DialogTitle className="text-xl font-display font-semibold text-foreground truncate">
                      {selected.name}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground truncate mt-0.5">
                      {selected.email}
                    </DialogDescription>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge variant="secondary">{roleLabels[selected.role] || selected.role}</Badge>
                      <Badge
                        variant={selected.is_active !== false ? 'default' : 'destructive'}
                        className={selected.is_active !== false ? 'gradient-primary border-0 text-primary-foreground' : ''}
                      >
                        {selected.is_active !== false ? 'Active' : 'Inactive'}
                      </Badge>
                      {selected.onboarding_completed !== false && (
                        <Badge variant="outline" className="text-green-600 border-green-600/30">
                          <CheckCircle className="w-3 h-3 mr-1" /> Onboarded
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 space-y-4 max-h-[50vh] overflow-y-auto">
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Fingerprint className="w-3.5 h-3.5" /> Identity
                  </h4>
                  <div className="rounded-lg border border-border bg-muted/20 divide-y divide-border">
                    <div className="flex justify-between items-center px-4 py-2.5 text-sm">
                      <span className="text-muted-foreground">User ID</span>
                      <span className="font-mono text-xs truncate max-w-[200px]" title={selected.id}>{selected.id}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-2.5 text-sm">
                      <span className="text-muted-foreground flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Email</span>
                      <span className="font-medium truncate max-w-[220px]" title={selected.email}>{selected.email}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" /> Role & access
                  </h4>
                  <div className="rounded-lg border border-border bg-muted/20 divide-y divide-border">
                    <div className="flex justify-between items-center px-4 py-2.5 text-sm">
                      <span className="text-muted-foreground">Role</span>
                      <span className="font-medium">{roleLabels[selected.role] || selected.role}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-2.5 text-sm">
                      <span className="text-muted-foreground flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> Gym</span>
                      <span className="font-medium truncate max-w-[200px]">{selected.gym_name || selected.gym_id || '—'}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-2.5 text-sm">
                      <span className="text-muted-foreground">Status</span>
                      <span className={selected.is_active !== false ? 'text-green-600 font-medium' : 'text-destructive font-medium'}>
                        {selected.is_active !== false ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> Account
                  </h4>
                  <div className="rounded-lg border border-border bg-muted/20 divide-y divide-border">
                    <div className="flex justify-between items-center px-4 py-2.5 text-sm">
                      <span className="text-muted-foreground">Onboarding</span>
                      <span>{selected.onboarding_completed !== false ? 'Completed' : 'Pending'}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-2.5 text-sm">
                      <span className="text-muted-foreground">Created</span>
                      <span className="text-foreground">{formatDate(selected.created_at)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-2.5 text-sm">
                      <span className="text-muted-foreground">Last updated</span>
                      <span className="text-foreground">{formatDate(selected.updated_at)}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-border bg-muted/20 flex flex-wrap gap-2 justify-end">
                <Button variant="outline" size="sm" onClick={() => setViewOpen(false)}>Close</Button>
                <Button variant="outline" size="sm" onClick={() => copyUserInfo(selected)}>
                  <Copy className="w-4 h-4 mr-1.5" /> Copy
                </Button>
                <Button size="sm" className="gradient-primary border-0 text-primary-foreground" onClick={() => { setViewOpen(false); openEdit(selected); }}>
                  <Pencil className="w-4 h-4 mr-1.5" /> Edit user
                </Button>
                {!isCurrentUser(selected) && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => { setViewOpen(false); setDeleteOpen(true); }}
                  >
                    <Trash2 className="w-4 h-4 mr-1.5" /> Delete
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete user</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{selected?.name}</strong> ({selected?.email})? This action cannot be undone. The user will lose access to the platform immediately.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Trash2 className="w-4 h-4 mr-2" />}
              Delete user
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>{selected ? `${selected.name} (${selected.email})` : ''}</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={form.role} onValueChange={(v) => setForm((f) => ({ ...f, role: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="master_admin">Master Admin</SelectItem>
                    <SelectItem value="gym_admin">Gym Admin</SelectItem>
                    <SelectItem value="trainer">Trainer</SelectItem>
                    <SelectItem value="member">Member</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Assign to gym</Label>
                <Select value={form.gym_id || 'none'} onValueChange={(v) => setForm((f) => ({ ...f, gym_id: v === 'none' ? '' : v }))}>
                  <SelectTrigger><SelectValue placeholder="No gym" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No gym</SelectItem>
                    {gyms.map((g) => (
                      <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <Label>Account active</Label>
                <Switch checked={form.is_active} onCheckedChange={(v) => setForm((f) => ({ ...f, is_active: v }))} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </DashboardLayout>
  );
}
