import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground">Settings</h2>
        <p className="text-muted-foreground text-sm">Manage your account and gym settings</p>
      </div>

      <div className="max-w-2xl space-y-6">
        <div className="bg-card border border-border rounded-xl p-6 shadow-card">
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">Profile</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input defaultValue={user?.name} className="bg-background" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input defaultValue={user?.email} className="bg-background" disabled />
            </div>
            <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => toast({ title: 'Demo Mode', description: 'Connect your FastAPI backend to save settings.' })}>
              Save Changes
            </Button>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 shadow-card">
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">API Configuration</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>FastAPI Backend URL</Label>
              <Input defaultValue="http://localhost:8000" className="bg-background" />
              <p className="text-xs text-muted-foreground">Set via VITE_API_BASE_URL environment variable</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
