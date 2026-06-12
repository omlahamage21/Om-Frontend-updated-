import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  Calendar, Fingerprint, CheckCircle, Download, Plus, EyeOff, Lock, XCircle, Navigation,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { authService, userService, gymService, type PlatformUser, type Gym } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import leafletIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import leafletIcon from 'leaflet/dist/images/marker-icon.png';
import leafletShadow from 'leaflet/dist/images/marker-shadow.png';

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
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [onboardingFilter, setOnboardingFilter] = useState<'all' | 'completed' | 'pending'>('all');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'name' | 'email'>('newest');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 20 | 50>(10);
  const [editOpen, setEditOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [selected, setSelected] = useState<PlatformUser | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState<{ role: string; gym_id: string; is_active: boolean }>({
    role: 'member',
    gym_id: '',
    is_active: true,
  });
  const [addForm, setAddForm] = useState<{
    name: string;
    email: string;
    password: string;
    role: 'master_admin' | 'gym_admin' | 'trainer' | 'member';
    gym_name: string;
    gym_location: string;
    gym_id: string;
  }>({
    name: '',
    email: '',
    password: '',
    role: 'member',
    gym_name: '',
    gym_location: '',
    gym_id: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [emailCheckStatus, setEmailCheckStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [otpCode, setOtpCode] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const emailCheckRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Map state for gym location inside Add User dialog (gym_admin role)
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<unknown>(null);
  const markerRef = useRef<unknown>(null);
  const [locating, setLocating] = useState(false);
  const [pickedCoords, setPickedCoords] = useState<{ lat: number; lng: number } | null>(null);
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

  const openAdd = () => {
    setAddForm({
      name: '',
      email: '',
      password: '',
      role: 'member',
      gym_name: '',
      gym_location: '',
      gym_id: '',
    });
    setShowPw(false);
    setEmailCheckStatus('idle');
    setOtpCode('');
    setOtpVerified(false);
    setOtpCooldown(0);
    setConfirmPassword('');
    setAddOpen(true);
  };

  const checkEmailAvailability = useCallback(async (email: string) => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailCheckStatus('idle');
      return;
    }
    setEmailCheckStatus('checking');
    try {
      const { data } = await authService.checkEmail(trimmed);
      setEmailCheckStatus(data.available ? 'available' : 'taken');
      if (!data.available) setOtpVerified(false);
    } catch {
      setEmailCheckStatus('idle');
    }
  }, []);

  useEffect(() => {
    if (!addOpen) return;
    if (emailCheckRef.current) clearTimeout(emailCheckRef.current);
    setEmailCheckStatus('idle');
    setOtpVerified(false);
    setOtpCode('');
    const email = addForm.email.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
    emailCheckRef.current = setTimeout(() => checkEmailAvailability(email), 450);
    return () => {
      if (emailCheckRef.current) clearTimeout(emailCheckRef.current);
    };
  }, [addForm.email, addOpen, checkEmailAvailability]);

  useEffect(() => {
    if (!addOpen) return;
    if (otpCooldown <= 0) return;
    const t = setInterval(() => setOtpCooldown((s) => (s <= 1 ? 0 : s - 1)), 1000);
    return () => clearInterval(t);
  }, [otpCooldown, addOpen]);

  const sendOtp = async () => {
    const email = addForm.email.trim().toLowerCase();
    if (!email) return;
    if (emailCheckStatus === 'taken') {
      toast({ title: 'Email already registered', description: 'Use a different email.', variant: 'destructive' });
      return;
    }
    setOtpSending(true);
    try {
      const { data } = await userService.sendEmailOtp({ email });
      toast({ title: 'Code sent', description: data.detail });
      if (data.retry_after_seconds) setOtpCooldown(data.retry_after_seconds);
    } catch (err: unknown) {
      const retryAfter = (err as { response?: { data?: { retry_after_seconds?: number } } })?.response?.data?.retry_after_seconds;
      if (retryAfter) setOtpCooldown(retryAfter);
      toast({ title: 'Could not send code', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setOtpSending(false);
    }
  };

  const verifyOtp = async () => {
    const email = addForm.email.trim().toLowerCase();
    if (!email || otpCode.trim().length !== 6) return;
    setOtpVerifying(true);
    try {
      const { data } = await userService.verifyEmailOtp({ email, code: otpCode.trim() });
      if (data.verified) {
        setOtpVerified(true);
        toast({ title: 'Email verified', description: 'OTP verified successfully.' });
      } else {
        toast({ title: 'Verification failed', description: data.detail, variant: 'destructive' });
      }
    } catch (err) {
      setOtpVerified(false);
      toast({ title: 'Verification failed', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setOtpVerifying(false);
    }
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
      const data = await res.json();
      if (data.display_name) {
        setAddForm((f) => ({ ...f, gym_location: data.display_name }));
      }
    } catch {
      // ignore
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({ title: 'Geolocation not supported', variant: 'destructive' });
      return;
    }
    setLocating(true);

    const apply = (latitude: number, longitude: number) => {
      setPickedCoords({ lat: latitude, lng: longitude });
      if (mapInstanceRef.current && markerRef.current) {
        const map = mapInstanceRef.current as { setView: (p: [number, number], z: number) => void };
        const marker = markerRef.current as { setLatLng: (p: [number, number]) => void };
        map.setView([latitude, longitude], 14);
        marker.setLatLng([latitude, longitude]);
      }
      reverseGeocode(latitude, longitude);
      setLocating(false);
    };

    const fail = (err: GeolocationPositionError, didRetry: boolean) => {
      // iOS/Safari sometimes emits CoreLocation "kCLErrorLocationUnknown" which maps to code=2 (POSITION_UNAVAILABLE).
      // This is usually transient — retry once with relaxed accuracy, then try a short watchPosition window.
      if (!didRetry && err?.code === 2) {
        setTimeout(() => {
          navigator.geolocation.getCurrentPosition(
            (pos) => apply(pos.coords.latitude, pos.coords.longitude),
            (err2) => {
              // As a final fallback, try watchPosition for a few seconds — iOS often resolves after a short delay.
              let settled = false;
              const watchId = navigator.geolocation.watchPosition(
                (pos3) => {
                  if (settled) return;
                  settled = true;
                  navigator.geolocation.clearWatch(watchId);
                  apply(pos3.coords.latitude, pos3.coords.longitude);
                },
                () => {
                  // ignore; we handle via timeout
                },
                { enableHighAccuracy: false, maximumAge: 60000 }
              );
              setTimeout(() => {
                if (settled) return;
                settled = true;
                navigator.geolocation.clearWatch(watchId);
                setLocating(false);
                toast({
                  title: 'Couldn’t detect location automatically',
                  description: 'Use the map to pick the location, or try again with Precise Location enabled.',
                });
              }, 6000);
            },
            { enableHighAccuracy: false, timeout: 20000, maximumAge: 60000 }
          );
        }, 1200);
        return;
      }

      setLocating(false);
      if (err?.code === 1) {
        toast({
          title: 'Location permission denied',
          description: 'Allow location access in your browser settings and try again.',
          variant: 'destructive',
        });
      } else if (err?.code === 2) {
        toast({
          title: 'Location unavailable',
          description: 'Try again. If you are on iOS, enable “Precise Location” and move to an open area.',
          variant: 'destructive',
        });
      } else if (err?.code === 3) {
        toast({
          title: 'Location timed out',
          description: 'Try again. If you are on iOS, enable “Precise Location”.',
          variant: 'destructive',
        });
      } else {
        toast({ title: 'Unable to get location', variant: 'destructive' });
      }
    };

    navigator.geolocation.getCurrentPosition(
      (pos) => apply(pos.coords.latitude, pos.coords.longitude),
      (err) => fail(err, false),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    if (!addOpen) return;
    if (addForm.role !== 'gym_admin') return;
    if (!mapRef.current) return;
    const init = async () => {
      const L = (await import('leaflet')).default;
      await import('leaflet/dist/leaflet.css');
      delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: leafletIcon2x,
        iconUrl: leafletIcon,
        shadowUrl: leafletShadow,
      });
      if (mapInstanceRef.current) {
        (mapInstanceRef.current as { remove: () => void }).remove();
        mapInstanceRef.current = null;
      }
      const lat = 20.5937;
      const lng = 78.9629;
      const map = L.map(mapRef.current!, { scrollWheelZoom: false }).setView([lat, lng], 5);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
      const marker = L.marker([lat, lng], { draggable: true }).addTo(map);
      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        setPickedCoords({ lat: pos.lat, lng: pos.lng });
        reverseGeocode(pos.lat, pos.lng);
      });
      map.on('click', (e: { latlng: { lat: number; lng: number } }) => {
        marker.setLatLng(e.latlng);
        setPickedCoords({ lat: e.latlng.lat, lng: e.latlng.lng });
        reverseGeocode(e.latlng.lat, e.latlng.lng);
      });
      mapInstanceRef.current = map;
      markerRef.current = marker;

      // If user clicked "Use current location" before map finished mounting, apply it now.
      if (pickedCoords) {
        map.setView([pickedCoords.lat, pickedCoords.lng], 14);
        marker.setLatLng([pickedCoords.lat, pickedCoords.lng]);
      }
      setTimeout(() => (map as unknown as { invalidateSize: () => void }).invalidateSize(), 200);
    };
    init();
    return () => {
      if (mapInstanceRef.current) {
        (mapInstanceRef.current as { remove: () => void }).remove();
        mapInstanceRef.current = null;
      }
    };
  }, [addOpen, addForm.role, pickedCoords]);

  const canSubmitAdd =
    addForm.name.trim().length > 0 &&
    addForm.email.trim().length > 0 &&
    /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(addForm.password) &&
    addForm.password === confirmPassword &&
    otpVerified &&
    (addForm.role === 'gym_admin'
      ? addForm.gym_name.trim().length > 0
      : addForm.role === 'trainer' || addForm.role === 'member'
        ? addForm.gym_id.trim().length > 0
        : true);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await userService.add({
        name: addForm.name.trim(),
        email: addForm.email.trim().toLowerCase(),
        password: addForm.password,
        role: addForm.role,
        gym_name: addForm.role === 'gym_admin' ? addForm.gym_name.trim() : undefined,
        gym_location: addForm.role === 'gym_admin' ? addForm.gym_location.trim() : undefined,
        gym_id: addForm.role === 'trainer' || addForm.role === 'member' ? addForm.gym_id : undefined,
      });
      toast({
        title: 'User created',
        description: 'Created by admin • Email verified • Ready to sign in.',
      });
      setAddOpen(false);
      loadUsers();
      loadGyms();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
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
    const createdBy =
      u.created_via === 'admin' || u.created_by
        ? `\nCreated by admin: ${u.created_by_name || u.created_by_email || 'Admin'}`
        : '';
    const text = `User ID: ${u.id}\nName: ${u.name}\nEmail: ${u.email}\nRole: ${roleLabels[u.role]}\nGym: ${u.gym_name || '—'}\nStatus: ${u.is_active !== false ? 'Active' : 'Inactive'}${createdBy}${u.created_at ? `\nCreated: ${new Date(u.created_at).toLocaleString()}` : ''}${u.updated_at ? `\nUpdated: ${new Date(u.updated_at).toLocaleString()}` : ''}`;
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

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = users;
    if (q) {
      list = list.filter(
        (u) =>
          (u.name || '').toLowerCase().includes(q) ||
          (u.email || '').toLowerCase().includes(q),
      );
    }
    if (statusFilter === 'active') list = list.filter((u) => u.is_active !== false);
    if (statusFilter === 'inactive') list = list.filter((u) => u.is_active === false);
    if (onboardingFilter === 'completed') list = list.filter((u) => u.onboarding_completed !== false);
    if (onboardingFilter === 'pending') list = list.filter((u) => u.onboarding_completed === false);

    const byCreated = (u: PlatformUser) => (u.created_at ? new Date(u.created_at).getTime() : 0);
    if (sort === 'name') return [...list].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    if (sort === 'email') return [...list].sort((a, b) => (a.email || '').localeCompare(b.email || ''));
    if (sort === 'oldest') return [...list].sort((a, b) => byCreated(a) - byCreated(b));
    return [...list].sort((a, b) => byCreated(b) - byCreated(a));
  }, [users, searchQuery, statusFilter, onboardingFilter, sort]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, onboardingFilter, sort, pageSize, filterRole, filterGymId]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const pagedUsers = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, page, pageSize]);

  const exportCsv = () => {
    const rows = filteredUsers.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      gym_id: u.gym_id ?? '',
      gym_name: u.gym_name ?? '',
      active: u.is_active !== false ? 'true' : 'false',
      onboarding_completed: u.onboarding_completed !== false ? 'true' : 'false',
      created_at: u.created_at ?? '',
      updated_at: u.updated_at ?? '',
    }));
    const header = Object.keys(rows[0] || { id: '' }).join(',');
    const esc = (v: unknown) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const lines = rows.map((r) => Object.values(r).map(esc).join(','));
    const csv = [header, ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `platform-users-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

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
            <div className="w-full sm:w-auto">
              <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Status</Label>
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-full sm:w-auto">
              <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Onboarding</Label>
              <Select value={onboardingFilter} onValueChange={(v) => setOnboardingFilter(v as any)}>
                <SelectTrigger className="w-full sm:w-[170px]">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-full sm:w-auto">
              <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Sort</Label>
              <Select value={sort} onValueChange={(v) => setSort(v as any)}>
                <SelectTrigger className="w-full sm:w-[170px]">
                  <SelectValue placeholder="Newest" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest first</SelectItem>
                  <SelectItem value="oldest">Oldest first</SelectItem>
                  <SelectItem value="name">Name (A–Z)</SelectItem>
                  <SelectItem value="email">Email (A–Z)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-full sm:w-auto">
              <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Page size</Label>
              <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v) as 10 | 20 | 50)}>
                <SelectTrigger className="w-full sm:w-[140px]">
                  <SelectValue placeholder="10" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10 / page</SelectItem>
                  <SelectItem value="20">20 / page</SelectItem>
                  <SelectItem value="50">50 / page</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-full sm:w-auto">
              <Button variant="outline" onClick={exportCsv} disabled={loading || filteredUsers.length === 0}>
                <Download className="w-4 h-4 mr-2" /> Export
              </Button>
            </div>
            <div className="w-full sm:w-auto">
              <Button onClick={openAdd} className="gradient-primary border-0 text-primary-foreground w-full sm:w-auto">
                <Plus className="w-4 h-4 mr-2" /> Add user
              </Button>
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
            {pagedUsers.map((u) => (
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

        {!loading && filteredUsers.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-sm text-muted-foreground">
              Page <span className="font-medium text-foreground">{page}</span> of{' '}
              <span className="font-medium text-foreground">{totalPages}</span> •{' '}
              <span className="font-medium text-foreground">{filteredUsers.length}</span> total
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
                  {(selected.created_via === 'admin' || selected.created_by) && (
                    <Badge variant="outline" className="border-primary/30 text-primary">
                      Created by admin
                    </Badge>
                  )}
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
                    {(selected.created_via === 'admin' || selected.created_by) && (
                      <div className="flex justify-between items-center px-4 py-2.5 text-sm">
                        <span className="text-muted-foreground">Created by</span>
                        <span className="font-medium truncate max-w-[220px]">
                          {selected.created_by_name || selected.created_by_email || 'Admin'}
                        </span>
                      </div>
                    )}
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

      {/* Add user — professional form (registration fields) */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-lg w-[95vw] max-h-[80vh] h-[80vh] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-6 pt-6 pb-4 border-b border-border shrink-0">
            <DialogTitle>Add user</DialogTitle>
            <DialogDescription>
              Creates an account with <strong>Created by admin</strong> tag. Email verification is marked as completed.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAdd} className="flex-1 min-h-0 flex flex-col">
            <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-4">
                <div className="space-y-2">
                  <Label>Full name</Label>
                  <Input value={addForm.name} onChange={(e) => setAddForm((f) => ({ ...f, name: e.target.value }))} placeholder="John Doe" required />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="email"
                      className="pl-9 pr-9"
                      value={addForm.email}
                      onChange={(e) => setAddForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="user@example.com"
                      required
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2">
                      {emailCheckStatus === 'checking' && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
                      {emailCheckStatus === 'available' && <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-500" />}
                      {emailCheckStatus === 'taken' && <XCircle className="w-4 h-4 text-destructive" />}
                    </span>
                  </div>
                  {emailCheckStatus === 'taken' && (
                    <p className="text-xs text-destructive">This email is already registered.</p>
                  )}
                  {emailCheckStatus === 'available' && (
                    <p className="text-xs text-green-600 dark:text-green-500">Email is available.</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Email verification (OTP)</Label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={sendOtp}
                      disabled={otpSending || otpCooldown > 0 || !addForm.email.trim() || emailCheckStatus === 'taken'}
                    >
                      {otpSending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                      {otpCooldown > 0 ? `Resend in ${otpCooldown}s` : 'Send verification code'}
                    </Button>
                    <div className="flex-1 flex gap-2">
                      <Input
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="000000"
                        inputMode="numeric"
                        maxLength={6}
                        className="tracking-[0.35em] text-center font-semibold"
                        disabled={!addForm.email.trim()}
                      />
                      <Button
                        type="button"
                        onClick={verifyOtp}
                        disabled={otpVerifying || otpCode.length !== 6 || !addForm.email.trim()}
                        className="gradient-primary border-0 text-primary-foreground"
                      >
                        {otpVerifying ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify'}
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    {otpVerified ? (
                      <span className="text-green-600 dark:text-green-500 inline-flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" /> Email verified
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Verify the OTP to enable “Create user”.</span>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-muted-foreground" /> Password
                  </Label>
                  <div className="relative">
                    <Input
  type={showPw ? 'text' : 'password'}
  value={addForm.password}
  onChange={(e) =>
    setAddForm((f) => ({
      ...f,
      password: e.target.value,
    }))
  }
/>
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={showPw ? 'Hide password' : 'Show password'}
                    >
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground">
  Tip: Share this password with the user. They can change it later from Profile.
</p>

<p className="text-xs text-muted-foreground mt-2">
  Password must contain:
  <br />
  ✓ One Uppercase Letter
  <br />
  ✓ One Lowercase Letter
  <br />
  ✓ One Number
  <br />
  ✓ One Special Character (@#$%&)
  <br />
  ✓ Minimum 8 Characters
</p>

<div className="space-y-2">
  <Label>Confirm Password</Label>

  <Input
    type={showPw ? 'text' : 'password'}
    value={confirmPassword}
    onChange={(e) => setConfirmPassword(e.target.value)}
    placeholder="Confirm Password"
  />

  {confirmPassword &&
    addForm.password !== confirmPassword && (
      <p className="text-red-500 text-xs">
        Passwords do not match
      </p>
    )}
</div>

</div>

                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select
                    value={addForm.role}
                    onValueChange={(v) =>
                      setAddForm((f) => ({
                        ...f,
                        role: v as any,
                        gym_id: '',
                        gym_name: '',
                        gym_location: '',
                      }))
                    }
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="master_admin">Master Admin</SelectItem>
                      <SelectItem value="gym_admin">Gym Admin</SelectItem>
                      <SelectItem value="trainer">Trainer</SelectItem>
                      <SelectItem value="member">Member</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {(addForm.role === 'trainer' || addForm.role === 'member') && (
                  <div className="space-y-2">
                    <Label>Assign to gym</Label>
                    <Select value={addForm.gym_id || 'none'} onValueChange={(v) => setAddForm((f) => ({ ...f, gym_id: v === 'none' ? '' : v }))}>
                      <SelectTrigger><SelectValue placeholder="Select a gym" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Select a gym…</SelectItem>
                        {gyms.map((g) => (
                          <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">Trainers and members must belong to a gym.</p>
                  </div>
                )}

                {addForm.role === 'gym_admin' && (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label>Gym name</Label>
                      <Input value={addForm.gym_name} onChange={(e) => setAddForm((f) => ({ ...f, gym_name: e.target.value }))} placeholder="My Fitness Gym" required />
                    </div>
                    <div className="space-y-2">
                      <Label>Gym location</Label>
                      <div className="flex gap-2">
                        <Input value={addForm.gym_location} onChange={(e) => setAddForm((f) => ({ ...f, gym_location: e.target.value }))} placeholder="Enter address or pick on map" />
                        <Button type="button" variant="outline" size="icon" onClick={getCurrentLocation} disabled={locating} title="Use current location">
                          {locating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
                        </Button>
                      </div>
                      <div ref={mapRef} className="w-full h-44 rounded-xl border border-border overflow-hidden bg-muted" style={{ zIndex: 0 }} />
                      <p className="text-xs text-muted-foreground">Click the map or drag the marker to set the gym location.</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      The gym will be created as <strong>Pending verification</strong> until approved.
                    </p>
                  </div>
                )}
            </div>

            <div className="px-6 py-4 border-t border-border bg-muted/20 flex items-center justify-end gap-2 shrink-0">
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)} disabled={submitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting || !canSubmitAdd} className="gradient-primary border-0 text-primary-foreground">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create user'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      </div>
    </DashboardLayout>
  );
}
