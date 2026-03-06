import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { getApiBaseUrl } from '@/config/api';
import { Shield, User, Server } from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const isMasterAdmin = user?.role === 'master_admin';
  const appName = import.meta.env.VITE_APP_NAME || 'GymPoint';

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground">Settings</h2>
        <p className="text-muted-foreground text-sm">Manage your account and platform settings</p>
      </div>

      <div className="max-w-2xl space-y-6">
        <div className="bg-card border border-border rounded-xl p-6 shadow-card">
          <h3 className="font-display text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <User className="w-5 h-5" /> Profile
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input defaultValue={user?.name} className="bg-background" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input defaultValue={user?.email} className="bg-background" disabled />
            </div>
            <Button
              className="gradient-primary border-0 text-primary-foreground"
              onClick={() => toast({ title: 'Profile', description: 'Profile update can be wired to backend when implemented.' })}
            >
              Save Changes
            </Button>
          </div>
        </div>

        {isMasterAdmin && (
          <div className="bg-card border border-border rounded-xl p-6 shadow-card">
            <h3 className="font-display text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5" /> Platform settings
            </h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Application name</Label>
                <Input value={appName} className="bg-background" disabled />
                <p className="text-xs text-muted-foreground">Set via VITE_APP_NAME in .env</p>
              </div>
              <div className="space-y-2">
                <Label>Support email</Label>
                <Input placeholder="support@gympoint.com" className="bg-background" />
                <p className="text-xs text-muted-foreground">Contact for platform support (optional)</p>
              </div>
              <Button
                variant="outline"
                onClick={() => toast({ title: 'Platform settings', description: 'Save via backend when settings API is added.' })}
              >
                Save platform settings
              </Button>
            </div>
          </div>
        )}

        <div className="bg-card border border-border rounded-xl p-6 shadow-card">
          <h3 className="font-display text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Server className="w-5 h-5" /> API
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Backend URL</Label>
              <Input value={getApiBaseUrl()} className="bg-background" disabled />
              <p className="text-xs text-muted-foreground">All backend requests use this URL. Set VITE_API_BASE_URL in gympoint/.env only. Restart dev server after change.</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
