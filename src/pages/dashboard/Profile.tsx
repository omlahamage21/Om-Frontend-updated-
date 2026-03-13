import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { profileService, authService } from '@/services/endpoints';
import type { User } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import {
  User as UserIcon,
  Mail,
  Lock,
  Loader2,
  Eye,
  EyeOff,
  Building2,
  Shield,
  CheckCircle,
  Settings,
  KeyRound,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const roleLabels: Record<string, string> = {
  master_admin: 'Master Admin',
  gym_admin: 'Gym Admin',
  trainer: 'Trainer',
  member: 'Member',
};

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [changePwOpen, setChangePwOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  const loadProfile = () => {
    setLoading(true);
    authService
      .getProfile()
      .then((res) => {
        const data = res.data;
        setProfile(data);
        setName(data?.name ?? '');
        updateUser(data ?? user!);
      })
      .catch(() => {
        setProfile(user);
        if (user?.name) setName(user.name);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile();
  }, []);

  useEffect(() => {
    if (profile?.name) setName(profile.name);
  }, [profile]);

  const displayUser = profile ?? user;

  const handleSaveProfile = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      toast({ title: 'Validation', description: 'Name is required', variant: 'destructive' });
      return;
    }
    setSaving(true);
    profileService
      .updateProfile({ name: trimmed })
      .then((res) => {
        const updated = res.data;
        updateUser({ ...user!, ...updated });
        setProfile(updated);
        toast({ title: 'Success', description: 'Profile updated.' });
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setSaving(false));
  };

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword) {
      toast({ title: 'Validation', description: 'Current and new password are required', variant: 'destructive' });
      return;
    }
    if (newPassword.length < 6) {
      toast({ title: 'Validation', description: 'New password must be at least 6 characters', variant: 'destructive' });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: 'Validation', description: 'New passwords do not match', variant: 'destructive' });
      return;
    }
    setChangingPw(true);
    profileService
      .changePassword({ current_password: currentPassword, new_password: newPassword })
      .then(() => {
        toast({ title: 'Success', description: 'Password updated. Use it next time you sign in.' });
        setChangePwOpen(false);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setChangingPw(false));
  };

  if (loading && !displayUser) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0 max-w-3xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">Profile</h2>
            <p className="text-muted-foreground text-sm mt-1">Manage your account details and security</p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/dashboard/settings" className="flex items-center gap-2">
              <Settings className="w-4 h-4" /> Settings
            </Link>
          </Button>
        </div>

        {/* Account summary */}
        <Card className="border-border shadow-card overflow-hidden">
          <CardContent className="p-0">
            <div className="bg-muted/30 px-6 py-4 sm:py-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                <div className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-2xl font-bold shrink-0">
                  {displayUser?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="flex-1 text-center sm:text-left min-w-0">
                  <h3 className="font-display text-xl font-semibold text-foreground truncate">
                    {displayUser?.name || 'User'}
                  </h3>
                  <p className="text-sm text-muted-foreground truncate mt-0.5">{displayUser?.email}</p>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
                    <Badge variant="secondary" className="font-medium">
                      {roleLabels[displayUser?.role ?? ''] ?? displayUser?.role}
                    </Badge>
                    {displayUser?.onboarding_completed !== false && (
                      <Badge variant="outline" className="text-green-600 border-green-600/30 bg-green-500/10">
                        <CheckCircle className="w-3 h-3 mr-1" /> Onboarded
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Personal information */}
        <Card className="border-border shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <UserIcon className="w-5 h-5 text-primary" /> Personal information
            </CardTitle>
            <CardDescription>Update your display name. Email is managed by your account and cannot be changed here.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Display name</Label>
                <Input
                  id="profile-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="w-4 h-4" /> Email address
                </Label>
                <Input value={displayUser?.email ?? ''} disabled className="bg-muted" />
                <p className="text-xs text-muted-foreground">Email cannot be changed. Contact support if you need to update it.</p>
              </div>
            </div>
            <Button
              onClick={handleSaveProfile}
              disabled={saving}
              className="gradient-primary border-0 text-primary-foreground"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Save changes
            </Button>
          </CardContent>
        </Card>

        {/* Role & access */}
        <Card className="border-border shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Shield className="w-5 h-5 text-primary" /> Role & access
            </CardTitle>
            <CardDescription>Your role and assigned gym. Changes require an administrator.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Role</p>
                <p className="font-semibold text-foreground mt-1">
                  {roleLabels[displayUser?.role ?? ''] ?? displayUser?.role}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" /> Gym
                </p>
                <p className="font-semibold text-foreground mt-1 truncate">
                  {displayUser?.gym_name || (displayUser?.gym_id ? `ID: ${displayUser.gym_id}` : '—')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card id="password" className="border-border shadow-card scroll-mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Lock className="w-5 h-5 text-primary" /> Security
            </CardTitle>
            <CardDescription>
              Change your password to keep your account secure. Use at least 6 characters. If you signed in with Google, set a password here to also sign in with email.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border border-border bg-muted/20">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-primary/10 p-2">
                  <KeyRound className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Password</p>
                  <p className="text-sm text-muted-foreground">Last changed in account settings</p>
                </div>
              </div>
              <Button variant="outline" onClick={() => setChangePwOpen(true)}>
                Change password
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={changePwOpen} onOpenChange={setChangePwOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change password</DialogTitle>
            <DialogDescription>
              Enter your current password and choose a new one. You will use the new password the next time you sign in.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Current password</Label>
              <div className="relative">
                <Input
                  type={showCurrentPw ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowCurrentPw(!showCurrentPw)}
                >
                  {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>New password</Label>
              <div className="relative">
                <Input
                  type={showNewPw ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowNewPw(!showNewPw)}
                >
                  {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Confirm new password</Label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setChangePwOpen(false)}>Cancel</Button>
            <Button
              onClick={handleChangePassword}
              disabled={changingPw}
              className="gradient-primary border-0 text-primary-foreground"
            >
              {changingPw ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Update password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
