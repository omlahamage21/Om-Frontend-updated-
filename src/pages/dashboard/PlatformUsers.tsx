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
} from 'lucide-react';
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
  const [selected, setSelected] = useState<PlatformUser | null>(null);
  const [submitting, setSubmitting] = useState(false);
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
    const text = `${u.name}\n${u.email}\nRole: ${roleLabels[u.role]}\nGym: ${u.gym_name || '—'}\nStatus: ${u.is_active !== false ? 'Active' : 'Inactive'}`;
    navigator.clipboard.writeText(text).then(() => toast({ title: 'Copied', description: 'User details copied.' }));
  };

  const filteredUsers = searchQuery.trim()
    ? users.filter(
        (u) =>
          u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          u.email?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : users;

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">Platform Users</h2>
          <p className="text-muted-foreground text-sm">Manage roles, gym assignment and account status</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-4 items-center">
        <div className="flex items-center gap-2">
          <Label className="text-sm text-muted-foreground whitespace-nowrap">Search</Label>
          <Input
            placeholder="Name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-[200px]"
          />
        </div>
        <div className="flex items-center gap-2">
          <Label className="text-sm text-muted-foreground whitespace-nowrap">Role</Label>
          <Select value={filterRole || 'all'} onValueChange={(v) => setFilterRole(v === 'all' ? '' : v)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="master_admin">Master Admin</SelectItem>
              <SelectItem value="gym_admin">Gym Admin</SelectItem>
              <SelectItem value="trainer">Trainer</SelectItem>
              <SelectItem value="member">Member</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Label className="text-sm text-muted-foreground whitespace-nowrap">Gym</Label>
          <Select value={filterGymId || 'all'} onValueChange={(v) => setFilterGymId(v === 'all' ? '' : v)}>
            <SelectTrigger className="w-[180px]">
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

      {loading && (
        <div className="flex items-center gap-2 text-muted-foreground mb-4">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading users…
        </div>
      )}

      <div className="bg-card border border-border rounded-xl shadow-card overflow-x-auto">
        <Table>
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

      {/* View user details */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" /> {selected?.name}
            </DialogTitle>
            <DialogDescription>User profile and role</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 py-2">
              <div className="text-sm">
                <span className="text-muted-foreground">Email: </span>
                <span className="font-medium">{selected.email}</span>
              </div>
              <div className="flex gap-2">
                <Badge variant="secondary">{roleLabels[selected.role] || selected.role}</Badge>
                <Badge variant={selected.is_active !== false ? 'default' : 'destructive'}>
                  {selected.is_active !== false ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                Gym: {selected.gym_name || '—'}
              </div>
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
    </DashboardLayout>
  );
}
