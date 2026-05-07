import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { profileService, authService, type User } from '@/services/endpoints';
import { useAuth } from '@/contexts/AuthContext';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import { Bell, Globe, Loader2, Palette, Shield, Mail, Phone, Building2 } from 'lucide-react';

type Theme = 'light' | 'dark' | 'system';

export default function Preferences() {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const isMaster = user?.role === 'master_admin';

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [theme, setTheme] = useState<Theme>('system');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailDigest, setEmailDigest] = useState(false);
  const [productUpdates, setProductUpdates] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [language, setLanguage] = useState('en');

  // Master admin-only branding/support fields
  const [platformName, setPlatformName] = useState('');
  const [supportEmail, setSupportEmail] = useState('');
  const [supportPhone, setSupportPhone] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');

  const seedFromUser = (u: User | null) => {
    const p = u?.preferences || {};
    setTheme((p.theme as Theme) || 'system');
    setNotificationsEnabled(p.notifications_enabled !== false);
    setEmailDigest(Boolean(p.email_digest));
    setProductUpdates(p.product_updates !== false);
    setSecurityAlerts(p.security_alerts !== false);
    setTimezone((p.timezone as string) || u?.timezone || 'Asia/Kolkata');
    setLanguage((p.language as string) || u?.language || 'en');
    setPlatformName((p.platform_name as string) || '');
    setSupportEmail((p.support_email as string) || '');
    setSupportPhone((p.support_phone as string) || '');
    setCompanyAddress((p.company_address as string) || '');
  };

  useEffect(() => {
    setLoading(true);
    authService
      .getProfile()
      .then((res) => {
        seedFromUser(res.data);
        updateUser(res.data);
      })
      .catch(() => seedFromUser(user ?? null))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dirty = useMemo(() => {
    const p = user?.preferences || {};
    const current = {
      theme: (p.theme as Theme) || 'system',
      notifications_enabled: p.notifications_enabled !== false,
      email_digest: Boolean(p.email_digest),
      product_updates: p.product_updates !== false,
      security_alerts: p.security_alerts !== false,
      timezone: (p.timezone as string) || user?.timezone || 'Asia/Kolkata',
      language: (p.language as string) || user?.language || 'en',
      platform_name: (p.platform_name as string) || '',
      support_email: (p.support_email as string) || '',
      support_phone: (p.support_phone as string) || '',
      company_address: (p.company_address as string) || '',
    };
    const next = {
      theme,
      notifications_enabled: notificationsEnabled,
      email_digest: emailDigest,
      product_updates: productUpdates,
      security_alerts: securityAlerts,
      timezone,
      language,
      platform_name: platformName,
      support_email: supportEmail,
      support_phone: supportPhone,
      company_address: companyAddress,
    };
    return JSON.stringify(current) !== JSON.stringify(next);
  }, [
    user,
    theme,
    notificationsEnabled,
    emailDigest,
    productUpdates,
    securityAlerts,
    timezone,
    language,
    platformName,
    supportEmail,
    supportPhone,
    companyAddress,
  ]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        theme,
        notifications_enabled: notificationsEnabled,
        email_digest: emailDigest,
        product_updates: productUpdates,
        security_alerts: securityAlerts,
        timezone,
        language,
        ...(isMaster
          ? {
              platform_name: platformName.trim() || null,
              support_email: supportEmail.trim() || null,
              support_phone: supportPhone.trim() || null,
              company_address: companyAddress.trim() || null,
            }
          : {}),
      };
      const res = await profileService.updatePreferences(payload);
      updateUser(res.data);
      toast({ title: 'Saved', description: 'Preferences updated successfully.' });
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="w-full min-w-0 max-w-none space-y-6">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">Preferences</h2>
          <p className="text-muted-foreground text-sm mt-1">Personalize your dashboard and communication settings</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground bg-card border border-border rounded-xl">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading preferences…
          </div>
        ) : (
          <>
            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="border-border shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Palette className="w-5 h-5 text-primary" /> Appearance
                  </CardTitle>
                  <CardDescription>Choose how GymPoint looks on your device.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Theme</Label>
                    <Select value={theme} onValueChange={(v) => setTheme(v as Theme)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="system">System</SelectItem>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="dark">Dark</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">System will match your OS preference automatically.</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Globe className="w-5 h-5 text-primary" /> Region & language
                  </CardTitle>
                  <CardDescription>Localization settings for time and language.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Timezone</Label>
                      <Select value={timezone} onValueChange={setTimezone}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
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
                      <Label>Language</Label>
                      <Select value={language} onValueChange={setLanguage}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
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
            </div>

            <Card className="border-border shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Bell className="w-5 h-5 text-primary" /> Notifications
                </CardTitle>
                <CardDescription>Control how we communicate updates and security events.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-muted/20 p-4">
                  <div>
                    <div className="font-medium text-foreground">In-app notifications</div>
                    <div className="text-sm text-muted-foreground">Enable alerts inside the dashboard.</div>
                  </div>
                  <Switch checked={notificationsEnabled} onCheckedChange={setNotificationsEnabled} />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 p-4">
                    <div className="min-w-0">
                      <div className="font-medium text-foreground">Email digest</div>
                      <div className="text-xs text-muted-foreground">Weekly summary</div>
                    </div>
                    <Switch checked={emailDigest} onCheckedChange={setEmailDigest} />
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 p-4">
                    <div className="min-w-0">
                      <div className="font-medium text-foreground">Product updates</div>
                      <div className="text-xs text-muted-foreground">New features</div>
                    </div>
                    <Switch checked={productUpdates} onCheckedChange={setProductUpdates} />
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 p-4">
                    <div className="min-w-0">
                      <div className="font-medium text-foreground">Security alerts</div>
                      <div className="text-xs text-muted-foreground">Important</div>
                    </div>
                    <Switch checked={securityAlerts} onCheckedChange={setSecurityAlerts} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {isMaster && (
              <Card className="border-border shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Shield className="w-5 h-5 text-primary" /> Platform defaults (Master Admin)
                  </CardTitle>
                  <CardDescription>Branding and support details shown across the platform.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2"><Building2 className="w-4 h-4 text-muted-foreground" /> Platform name</Label>
                      <Input value={platformName} onChange={(e) => setPlatformName(e.target.value)} placeholder="GymPoint" />
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2"><Mail className="w-4 h-4 text-muted-foreground" /> Support email</Label>
                      <Input value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} placeholder="support@gympoint.com" />
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2"><Phone className="w-4 h-4 text-muted-foreground" /> Support phone</Label>
                      <Input value={supportPhone} onChange={(e) => setSupportPhone(e.target.value)} placeholder="+91 00000 00000" />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label>Company address</Label>
                      <Textarea value={companyAddress} onChange={(e) => setCompanyAddress(e.target.value)} placeholder="Company HQ address" className="min-h-[96px]" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="text-sm text-muted-foreground">
                {dirty ? 'You have unsaved changes.' : 'All changes are saved.'}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => seedFromUser(user ?? null)}
                  disabled={!dirty || saving}
                >
                  Reset
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={saving || !dirty}
                  className="gradient-primary border-0 text-primary-foreground"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Save preferences
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

