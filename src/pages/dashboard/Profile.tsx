import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { profileService } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import {
  User, Mail, Lock, Loader2, Eye, EyeOff, Building2, Shield,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [changePwOpen, setChangePwOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  useEffect(() => {
    if (user?.name) setName(user.name);
  }, [user]);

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
        updateUser({ ...user!, ...res.data });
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

  const roleLabel: Record<string, string> = {
    master_admin: 'Master Admin',
    gym_admin: 'Gym Admin',
    trainer: 'Trainer',
    member: 'Member',
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">Profile</h2>
          <p className="text-muted-foreground text-sm">Manage your account details and security</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 shadow-card space-y-6">
          <h3 className="font-display text-lg font-semibold text-foreground flex items-center gap-2">
            <User className="w-5 h-5" /> Personal information
          </h3>
          <div className="grid gap-4">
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
                <Mail className="w-4 h-4" /> Email
              </Label>
              <Input value={user?.email ?? ''} disabled className="bg-muted" />
              <p className="text-xs text-muted-foreground">Email cannot be changed here.</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="w-4 h-4" />
              <span>Role: <strong className="text-foreground">{roleLabel[user?.role ?? ''] ?? user?.role}</strong></span>
            </div>
            {user?.gym_id && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Building2 className="w-4 h-4" />
                <span>Gym ID: {String(user.gym_id)}</span>
              </div>
            )}
          </div>
          <Button
            onClick={handleSaveProfile}
            disabled={saving}
            className="gradient-primary border-0 text-primary-foreground"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save changes'}
          </Button>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 shadow-card space-y-4">
          <h3 className="font-display text-lg font-semibold text-foreground flex items-center gap-2">
            <Lock className="w-5 h-5" /> Password
          </h3>
          <p className="text-sm text-muted-foreground">
            Change your password to keep your account secure. Use a strong password with at least 6 characters.
          </p>
          <Button variant="outline" onClick={() => setChangePwOpen(true)}>
            Change password
          </Button>
        </div>
      </div>

      <Dialog open={changePwOpen} onOpenChange={setChangePwOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change password</DialogTitle>
            <DialogDescription>
              Enter your current password and choose a new one. You will need to sign in again with the new password.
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
                  className="absolute right-0 top-0 h-full"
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
                  className="absolute right-0 top-0 h-full"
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
              {changingPw ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update password'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
