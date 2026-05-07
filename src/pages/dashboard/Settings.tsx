import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { getApiBaseUrl } from '@/config/api';
import { authService, platformInvoiceService, profileService, type PlatformInvoiceSettingsDoc } from '@/services/endpoints';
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
  Receipt,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

const THEME_KEY = 'gympoint-theme';

const INVOICE_DEFAULTS: Omit<PlatformInvoiceSettingsDoc, '_id' | 'updated_at'> = {
  legal_name: 'RUDRANSH INFOTECH PRIVATE LIMITED',
  registered_office: 'Tasgaon, Sangli, Maharashtra – 416312',
  website: 'https://www.rudranshiinfotech.com',
  support_email: 'support@rudranshiinfotech.com',
  support_phone: '',
  company_gstin: '',
  gst_enabled: false,
  gst_rate_percent: 18,
  invoice_due_days: 7,
  notes_text:
    '- This is a subscription-based service for GymPoint SaaS platform.\n- Access will be active for the billing period mentioned above.\n- Late payments may result in temporary suspension of services.',
  terms_text:
    '1. Subscription is billed in advance.\n2. No refunds once the billing cycle starts.\n3. Renewal is automatic unless cancelled before due date.\n4. All disputes are subject to Sangli jurisdiction.',
  signatory_block: '',
  logo_data_url: null,
};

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
  const location = useLocation();
  const invoiceSectionRef = useRef<HTMLDivElement>(null);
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
  const [invoiceDraft, setInvoiceDraft] = useState(INVOICE_DEFAULTS);
  const [loadingInvoice, setLoadingInvoice] = useState(false);
  const [savingInvoice, setSavingInvoice] = useState(false);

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

  useEffect(() => {
    if (!isMasterAdmin) return;
    let cancelled = false;
    setLoadingInvoice(true);
    platformInvoiceService
      .get()
      .then((res) => {
        if (cancelled) return;
        const d = res.data;
        setInvoiceDraft({
          legal_name: d.legal_name ?? INVOICE_DEFAULTS.legal_name,
          registered_office: d.registered_office ?? INVOICE_DEFAULTS.registered_office,
          website: d.website ?? INVOICE_DEFAULTS.website,
          support_email: d.support_email ?? INVOICE_DEFAULTS.support_email,
          support_phone: d.support_phone ?? INVOICE_DEFAULTS.support_phone,
          company_gstin: d.company_gstin ?? INVOICE_DEFAULTS.company_gstin,
          gst_enabled: Boolean(d.gst_enabled),
          gst_rate_percent: d.gst_rate_percent ?? INVOICE_DEFAULTS.gst_rate_percent,
          invoice_due_days: d.invoice_due_days ?? INVOICE_DEFAULTS.invoice_due_days,
          notes_text: d.notes_text ?? INVOICE_DEFAULTS.notes_text,
          terms_text: d.terms_text ?? INVOICE_DEFAULTS.terms_text,
          signatory_block: d.signatory_block ?? INVOICE_DEFAULTS.signatory_block,
          logo_data_url: d.logo_data_url ?? null,
        });
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoadingInvoice(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isMasterAdmin]);

  useEffect(() => {
    if (!isMasterAdmin || location.hash !== '#invoice-format') return;
    const t = window.setTimeout(() => {
      invoiceSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
    return () => window.clearTimeout(t);
  }, [isMasterAdmin, location.hash, location.pathname]);

  const handleSaveInvoiceSettings = () => {
    setSavingInvoice(true);
    platformInvoiceService
      .update(invoiceDraft)
      .then((res) => {
        const d = res.data;
        setInvoiceDraft({
          legal_name: d.legal_name ?? INVOICE_DEFAULTS.legal_name,
          registered_office: d.registered_office ?? INVOICE_DEFAULTS.registered_office,
          website: d.website ?? INVOICE_DEFAULTS.website,
          support_email: d.support_email ?? INVOICE_DEFAULTS.support_email,
          support_phone: d.support_phone ?? INVOICE_DEFAULTS.support_phone,
          company_gstin: d.company_gstin ?? INVOICE_DEFAULTS.company_gstin,
          gst_enabled: Boolean(d.gst_enabled),
          gst_rate_percent: d.gst_rate_percent ?? INVOICE_DEFAULTS.gst_rate_percent,
          invoice_due_days: d.invoice_due_days ?? INVOICE_DEFAULTS.invoice_due_days,
          notes_text: d.notes_text ?? INVOICE_DEFAULTS.notes_text,
          terms_text: d.terms_text ?? INVOICE_DEFAULTS.terms_text,
          signatory_block: d.signatory_block ?? INVOICE_DEFAULTS.signatory_block,
          logo_data_url: d.logo_data_url ?? null,
        });
        toast({
          title: 'Invoice format saved',
          description: 'Gym admin PDF downloads and post-payment invoice emails will use this template.',
        });
      })
      .catch((err) =>
        toast({
          title: 'Could not save',
          description: err?.response?.data?.detail || 'Try again.',
          variant: 'destructive',
        }),
      )
      .finally(() => setSavingInvoice(false));
  };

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
      <div className="w-full min-w-0 max-w-5xl mx-auto space-y-6">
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

        {isMasterAdmin && (
          <Card
            id="invoice-format"
            ref={invoiceSectionRef}
            className="border-border shadow-card scroll-mt-24 ring-offset-background"
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Receipt className="w-5 h-5 text-primary" /> Platform invoice format
              </CardTitle>
              <CardDescription>
                Defines the legal header, GST behaviour, notes, terms, and logo for{' '}
                <strong>subscription tax invoices</strong> (PDF from Billing and automated email after Razorpay payment).
                Member gym invoices on the Finance page are separate once that module ships.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loadingInvoice && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" /> Loading invoice template…
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label>Legal name</Label>
                  <Input
                    value={invoiceDraft.legal_name || ''}
                    onChange={(e) => setInvoiceDraft((p) => ({ ...p, legal_name: e.target.value }))}
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Registered office</Label>
                  <Input
                    value={invoiceDraft.registered_office || ''}
                    onChange={(e) => setInvoiceDraft((p) => ({ ...p, registered_office: e.target.value }))}
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Website</Label>
                  <Input
                    value={invoiceDraft.website || ''}
                    onChange={(e) => setInvoiceDraft((p) => ({ ...p, website: e.target.value }))}
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Support email</Label>
                  <Input
                    type="email"
                    value={invoiceDraft.support_email || ''}
                    onChange={(e) => setInvoiceDraft((p) => ({ ...p, support_email: e.target.value }))}
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone (optional)</Label>
                  <Input
                    value={invoiceDraft.support_phone || ''}
                    onChange={(e) => setInvoiceDraft((p) => ({ ...p, support_phone: e.target.value }))}
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Company GSTIN (optional)</Label>
                  <Input
                    value={invoiceDraft.company_gstin || ''}
                    onChange={(e) => setInvoiceDraft((p) => ({ ...p, company_gstin: e.target.value }))}
                    className="bg-background"
                    placeholder="27AAAAA0000A1Z5"
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border p-4 sm:col-span-2">
                  <div>
                    <p className="font-medium text-foreground">Show GST breakdown</p>
                    <p className="text-sm text-muted-foreground">
                      When on, total paid is split into taxable value + GST at the rate below (reverse calculation).
                    </p>
                  </div>
                  <Switch
                    checked={Boolean(invoiceDraft.gst_enabled)}
                    onCheckedChange={(c) => setInvoiceDraft((p) => ({ ...p, gst_enabled: c }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>GST rate (%)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={40}
                    step={0.01}
                    value={invoiceDraft.gst_rate_percent ?? 18}
                    onChange={(e) =>
                      setInvoiceDraft((p) => ({ ...p, gst_rate_percent: Number(e.target.value) || 0 }))
                    }
                    disabled={!invoiceDraft.gst_enabled}
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Due date (days after invoice date)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={90}
                    value={invoiceDraft.invoice_due_days ?? 7}
                    onChange={(e) =>
                      setInvoiceDraft((p) => ({ ...p, invoice_due_days: Number(e.target.value) || 0 }))
                    }
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Header logo (PNG/JPG, max ~500KB)</Label>
                  <div className="flex flex-wrap items-center gap-3">
                    <Input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="max-w-xs bg-background"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        if (f.size > 520000) {
                          toast({ title: 'File too large', description: 'Use a smaller image.', variant: 'destructive' });
                          return;
                        }
                        const reader = new FileReader();
                        reader.onload = () =>
                          setInvoiceDraft((p) => ({ ...p, logo_data_url: String(reader.result || '') }));
                        reader.readAsDataURL(f);
                      }}
                    />
                    {invoiceDraft.logo_data_url ? (
                      <Button type="button" variant="ghost" size="sm" onClick={() => setInvoiceDraft((p) => ({ ...p, logo_data_url: null }))}>
                        Remove logo
                      </Button>
                    ) : null}
                  </div>
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Notes (PDF)</Label>
                  <Textarea
                    rows={4}
                    value={invoiceDraft.notes_text || ''}
                    onChange={(e) => setInvoiceDraft((p) => ({ ...p, notes_text: e.target.value }))}
                    className="bg-background font-mono text-xs"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Terms &amp; conditions (PDF)</Label>
                  <Textarea
                    rows={5}
                    value={invoiceDraft.terms_text || ''}
                    onChange={(e) => setInvoiceDraft((p) => ({ ...p, terms_text: e.target.value }))}
                    className="bg-background font-mono text-xs"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Authorized signatory block</Label>
                  <Textarea
                    rows={3}
                    value={invoiceDraft.signatory_block || ''}
                    onChange={(e) => setInvoiceDraft((p) => ({ ...p, signatory_block: e.target.value }))}
                    className="bg-background font-mono text-xs"
                  />
                </div>
              </div>
              <Button
                onClick={handleSaveInvoiceSettings}
                disabled={savingInvoice || loadingInvoice}
                className="gradient-primary border-0 text-primary-foreground"
              >
                {savingInvoice ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Save invoice format
              </Button>
            </CardContent>
          </Card>
        )}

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
