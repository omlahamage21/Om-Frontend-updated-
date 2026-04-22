import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { getApiBaseUrl } from '@/config/api';
import { authService, profileService } from '@/services/endpoints';
import {
  Shield,
  User,
  Server,
  Bell,
  Palette,
  Loader2,
  ExternalLink,
  KeyRound,
  Building2,
  Mail,
  Globe,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

const THEME_KEY = 'gympoint-theme';

function getStoredTheme(): 'light' | 'dark' | 'system' {
  if (typeof window === 'undefined') return 'system';
  const s = localStorage.getItem(THEME_KEY);
  if (s === 'light' || s === 'dark' || s === 'system') return s;
  return 'system';
}

function applyTheme(theme: 'light' | 'dark' | 'system') {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else if (theme === 'light') {
    root.classList.remove('dark');
  } else {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.classList.toggle('dark', prefersDark);
  }
}

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const isMasterAdmin = user?.role === 'master_admin';
  const appName = import.meta.env.VITE_APP_NAME || 'GymPoint';

  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(getStoredTheme);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailDigest, setEmailDigest] = useState(false);
  const [productUpdates, setProductUpdates] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [language, setLanguage] = useState('en');
  const [supportEmail, setSupportEmail] = useState('');
  const [supportPhone, setSupportPhone] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');
  const [savingPlatform, setSavingPlatform] = useState(false);
  const [loadingPreferences, setLoadingPreferences] = useState(false);

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      if (theme === 'system') applyTheme('system');
    };
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  useEffect(() => {
    setLoadingPreferences(true);
    authService
      .getProfile()
      .then((res) => {
        const data = res.data;
        const prefs = data?.preferences;
        if (prefs?.theme) setTheme(prefs.theme);
        if (typeof prefs?.notifications_enabled === 'boolean') setNotificationsEnabled(prefs.notifications_enabled);
        if (typeof prefs?.email_digest === 'boolean') setEmailDigest(prefs.email_digest);
        if (typeof prefs?.product_updates === 'boolean') setProductUpdates(prefs.product_updates);
        if (typeof prefs?.security_alerts === 'boolean') setSecurityAlerts(prefs.security_alerts);
        if (prefs?.timezone) setTimezone(prefs.timezone);
        if (prefs?.language) setLanguage(prefs.language);
        if (prefs?.support_email) setSupportEmail(prefs.support_email);
        if (prefs?.support_phone) setSupportPhone(prefs.support_phone);
        if (prefs?.company_address) setCompanyAddress(prefs.company_address);
        if (user) updateUser({ ...user, ...data });
      })
      .catch(() => undefined)
      .finally(() => setLoadingPreferences(false));
  }, []);

  const handleSavePlatformSettings = () => {
    setSavingPlatform(true);
    profileService
      .updatePreferences({
        theme,
        notifications_enabled: notificationsEnabled,
        email_digest: emailDigest,
        product_updates: productUpdates,
        security_alerts: securityAlerts,
        timezone,
        language,
        platform_name: appName,
        support_email: supportEmail || null,
        support_phone: supportPhone || null,
        company_address: companyAddress || null,
      })
      .then((res) => {
        if (user) updateUser({ ...user, ...res.data });
        toast({ title: 'Settings saved', description: 'Preferences updated successfully.' });
      })
      .catch((err) => toast({ title: 'Error', description: err?.response?.data?.detail || 'Unable to save settings.', variant: 'destructive' }))
      .finally(() => setSavingPlatform(false));
  };

  return (
    <DashboardLayout>
      <div className="w-full min-w-0 max-w-none space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">Settings</h2>
            <p className="text-muted-foreground text-sm mt-1">Manage your account, preferences, and platform options</p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/dashboard/profile" className="flex items-center gap-2">
              <User className="w-4 h-4" /> Profile
            </Link>
          </Button>
        </div>

        {/* Account */}
        <Card className="border-border shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="w-5 h-5 text-primary" /> Account
            </CardTitle>
            <CardDescription>
              Your account information. Edit name, email display, and password in Profile.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={user?.name ?? ''} disabled className="bg-muted" />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={user?.email ?? ''} disabled className="bg-muted" />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link to="/dashboard/profile">Edit profile</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/dashboard/profile#password" className="flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5" /> Change password
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card className="border-border shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Shield className="w-5 h-5 text-primary" /> Security
            </CardTitle>
            <CardDescription>
              Password and security options. Change your password from Profile.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between rounded-lg border border-border p-4">
              <div>
                <p className="font-medium text-foreground">Password</p>
                <p className="text-sm text-muted-foreground">Update your password to keep your account secure</p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to="/dashboard/profile">Change password</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card className="border-border shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Palette className="w-5 h-5 text-primary" /> Preferences
            </CardTitle>
            <CardDescription>Appearance and notification preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {loadingPreferences && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading preferences
              </div>
            )}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Palette className="w-4 h-4" /> Theme
              </Label>
              <Select value={theme} onValueChange={(v) => setTheme(v as 'light' | 'dark' | 'system')}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">Choose how the dashboard looks for you</p>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-4">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">Notifications</p>
                  <p className="text-sm text-muted-foreground">Receive in-app and email notifications</p>
                </div>
              </div>
              <Switch checked={notificationsEnabled} onCheckedChange={setNotificationsEnabled} />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-4">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">Email digest</p>
                  <p className="text-sm text-muted-foreground">Weekly summary and important updates</p>
                </div>
              </div>
              <Switch checked={emailDigest} onCheckedChange={setEmailDigest} />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-4">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">Product updates</p>
                  <p className="text-sm text-muted-foreground">Get notified about new releases and features</p>
                </div>
              </div>
              <Switch checked={productUpdates} onCheckedChange={setProductUpdates} />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-4">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">Security alerts</p>
                  <p className="text-sm text-muted-foreground">Critical login and security notifications</p>
                </div>
              </div>
              <Switch checked={securityAlerts} onCheckedChange={setSecurityAlerts} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Globe className="w-4 h-4" /> Timezone
                </Label>
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Asia/Kolkata">Asia/Kolkata (IST)</SelectItem>
                    <SelectItem value="Asia/Dubai">Asia/Dubai (GST)</SelectItem>
                    <SelectItem value="Europe/London">Europe/London (GMT)</SelectItem>
                    <SelectItem value="America/New_York">America/New_York (ET)</SelectItem>
                    <SelectItem value="America/Los_Angeles">America/Los_Angeles (PT)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Globe className="w-4 h-4" /> Language
                </Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="hi">Hindi</SelectItem>
                    <SelectItem value="mr">Marathi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* API / Developer */}
        <Card className="border-border shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Server className="w-5 h-5 text-primary" /> API & connection
            </CardTitle>
            <CardDescription>
              Backend API URL used by this app. Change via environment or config.json in production.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Backend URL</Label>
              <Input value={getApiBaseUrl()} disabled className="bg-muted font-mono text-sm" />
              <p className="text-xs text-muted-foreground">
                Set <code className="rounded bg-muted px-1">VITE_API_BASE_URL</code> in <code className="rounded bg-muted px-1">gympoint/.env</code> or
                use <code className="rounded bg-muted px-1">public/config.json</code> for runtime override. Restart dev server after changing .env.
              </p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <a href={getApiBaseUrl()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5" /> Open API in new tab
              </a>
            </Button>
          </CardContent>
        </Card>

        {isMasterAdmin && (
          <Card className="border-border shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Building2 className="w-5 h-5 text-primary" /> Platform settings
              </CardTitle>
              <CardDescription>
                Application-wide settings stored on your admin profile.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Application name</Label>
                <Input value={appName} disabled className="bg-muted" />
                <p className="text-xs text-muted-foreground">Set via VITE_APP_NAME in .env</p>
              </div>
              <div className="space-y-2">
                <Label>Support email</Label>
                <Input
                  type="email"
                  placeholder="support@gympoint.in"
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  className="bg-background"
                />
                <p className="text-xs text-muted-foreground">Contact email shown for platform support (optional)</p>
              </div>
              <div className="space-y-2">
                <Label>Support phone</Label>
                <Input
                  type="tel"
                  placeholder="+91 6390420225"
                  value={supportPhone}
                  onChange={(e) => setSupportPhone(e.target.value)}
                  className="bg-background"
                />
              </div>
              <div className="space-y-2">
                <Label>Company address</Label>
                <Input
                  placeholder="Pune, Maharashtra, India"
                  value={companyAddress}
                  onChange={(e) => setCompanyAddress(e.target.value)}
                  className="bg-background"
                />
              </div>
              <Button
                onClick={handleSavePlatformSettings}
                disabled={savingPlatform}
                className="gradient-primary border-0 text-primary-foreground"
              >
                {savingPlatform ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Save platform settings
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
