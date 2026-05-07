import { lazy, ReactNode, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/contexts/NotificationsContext';
import { gymService, type Gym, type PricingPlan } from '@/services/endpoints';
import { computeBillingState, isActivePaidOutsideRenewalWindow, isInPaidRenewalWindow } from '@/lib/billing';
import { shouldShowRenewalBillingReminder, shouldShowTrialGraceBillingReminder } from '@/lib/billingReminders';
import { subscribeCheckoutResults } from '@/lib/checkoutBroadcast';
import { fetchSubscriptionPlans } from '@/lib/subscriptionPlans';
import { useToast } from '@/hooks/use-toast';

const LazyGymAdminChoosePlanDialog = lazy(() => import('@/components/billing/GymAdminChoosePlanDialog'));
const LazyEnterpriseEnrollmentDialog = lazy(() =>
  import('@/components/EnterpriseEnrollmentDialog').then((m) => ({ default: m.EnterpriseEnrollmentDialog })),
);
import {
  LayoutDashboard, Users, CreditCard, Receipt, MessageSquare,
  Brain, Settings, LogOut, Menu, ChevronLeft, Building2,
  UserCheck, Apple, Activity, HeartPulse, GraduationCap, Crown, Camera, X, CalendarDays,
  UserCog, BarChart3, Headphones, FileText, Bell, IndianRupee, Quote,
  Search, ChevronDown, UserCircle, Globe, Palette, ShieldCheck,
  Zap, TrendingUp, Lock, DollarSign, Package, AlertCircle, BookOpen, Layers, TicketPercent,
  Code2, Database, Server, Eye, Shield, Grid3x3, ArrowRight, Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent as ShadSidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarSeparator,
  SidebarInset,
  SidebarTrigger,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import gymPointLogo from '@/assets/gympoint-logo.png';

function SidebarBrand() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  return (
    <Link
      to="/"
      className={`flex items-center min-w-0 hover:opacity-80 transition-opacity ${
        collapsed ? 'justify-center w-full' : 'gap-2'
      }`}
      aria-label="GymPoint home"
      title="GymPoint"
    >
      <img
        src={gymPointLogo}
        alt="GymPoint"
        className={`rounded-lg object-contain shrink-0 ${collapsed ? 'w-9 h-9' : 'w-8 h-8'}`}
      />
      {!collapsed && <span className="font-display text-lg font-bold truncate">GymPoint</span>}
    </Link>
  );
}

function SidebarAccountFooter({ name, role, imageUrl }: { name: string; role: string; imageUrl?: string | null }) {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  return (
    <div className={`px-2 py-2 rounded-lg bg-sidebar-accent/40 ${collapsed ? 'flex justify-center' : 'flex items-center gap-3'}`}>
      <Avatar className={collapsed ? 'h-9 w-9' : 'h-9 w-9 shrink-0'}>
        <AvatarImage src={imageUrl ?? undefined} alt={name} />
        <AvatarFallback className="gradient-primary text-primary-foreground font-bold">
          {name?.charAt(0)?.toUpperCase() || 'U'}
        </AvatarFallback>
      </Avatar>
      {!collapsed && (
        <div className="min-w-0">
          <p className="text-sm font-semibold truncate">{name}</p>
          <p className="text-xs text-muted-foreground capitalize truncate">{role.replace('_', ' ')}</p>
        </div>
      )}
    </div>
  );
}
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';

type NavItem = {
  label: string;
  path?: string;
  icon: React.ElementType;
  roles: string[];
  children?: NavItem[];
  section?: string;
  disabled?: boolean;
  badge?: string;
};

// Master admin sidebar: only include routes that exist (avoid 404 → redirect loops).
const masterAdminNav: NavItem[] = [
  {
    label: 'Overview',
    icon: LayoutDashboard,
    roles: ['master_admin'],
    section: 'overview',
    children: [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['master_admin'] },
      { label: 'Notifications', path: '/dashboard/notifications', icon: Bell, roles: ['master_admin'] },
    ],
  },
  {
    label: 'Business',
    icon: Building2,
    roles: ['master_admin'],
    section: 'business',
    children: [
      { label: 'Verification Requests', path: '/dashboard/verification-requests', icon: UserCheck, roles: ['master_admin'] },
      { label: 'Gyms', path: '/dashboard/gyms', icon: Building2, roles: ['master_admin'] },
    ],
  },
  {
    label: 'Subscriptions',
    icon: Layers,
    roles: ['master_admin'],
    section: 'subscriptions',
    children: [
      { label: 'Overview', path: '/dashboard/subscriptions', icon: LayoutDashboard, roles: ['master_admin'] },
      { label: 'Gym directory', path: '/dashboard/subscriptions/gyms', icon: Building2, roles: ['master_admin'] },
      { label: 'Plans & catalog', path: '/dashboard/subscriptions/plans', icon: IndianRupee, roles: ['master_admin'] },
      { label: 'Coupon codes', path: '/dashboard/coupons', icon: TicketPercent, roles: ['master_admin'] },
    ],
  },
  {
    label: 'People',
    icon: Users,
    roles: ['master_admin'],
    section: 'people',
    children: [
      { label: 'Platform Users', path: '/dashboard/users', icon: UserCog, roles: ['master_admin'] },
      { label: 'Members', path: '/dashboard/members', icon: Users, roles: ['master_admin'] },
      { label: 'Trainers', path: '/dashboard/trainers', icon: GraduationCap, roles: ['master_admin'] },
    ],
  },
  {
    label: 'Finance',
    icon: Receipt,
    roles: ['master_admin'],
    section: 'finance',
    children: [
      { label: 'Payments', path: '/dashboard/payments', icon: Receipt, roles: ['master_admin'] },
      { label: 'Memberships', path: '/dashboard/memberships', icon: CreditCard, roles: ['master_admin'] },
      { label: 'Invoices', path: '/dashboard/invoices', icon: FileText, roles: ['master_admin'] },
      { label: 'Refunds', path: '/dashboard/refunds', icon: ArrowRight, roles: ['master_admin'] },
      { label: 'Payouts', path: '/dashboard/payouts', icon: DollarSign, roles: ['master_admin'] },
      { label: 'Tax & GST', path: '/dashboard/tax-gst', icon: ShieldCheck, roles: ['master_admin'] },
      { label: 'Revenue Reports', path: '/dashboard/revenue-reports', icon: BarChart3, roles: ['master_admin'] },
    ],
  },
  {
    label: 'Operations',
    icon: Headphones,
    roles: ['master_admin'],
    section: 'operations',
    children: [
      { label: 'Support Tickets', path: '/dashboard/support-tickets', icon: Headphones, roles: ['master_admin'] },
      { label: 'Inquiries', path: '/dashboard/inquiries', icon: MessageSquare, roles: ['master_admin'] },
      { label: 'Audit Log', path: '/dashboard/audit-log', icon: Database, roles: ['master_admin'] },
      { label: 'Status & Incidents', path: '/dashboard/status-incidents', icon: AlertCircle, roles: ['master_admin'] },
      { label: 'Tasks & Workflows', path: '/dashboard/tasks-workflows', icon: Zap, roles: ['master_admin'] },
      { label: 'Announcements', path: '/dashboard/platform-announcements', icon: Bell, roles: ['master_admin'] },
      { label: 'Email Templates', path: '/dashboard/email-templates', icon: MessageSquare, roles: ['master_admin'] },
      { label: 'SMS / WhatsApp', path: '/dashboard/sms-whatsapp', icon: MessageSquare, roles: ['master_admin'] },
    ],
  },
  {
    label: 'Growth',
    icon: BarChart3,
    roles: ['master_admin'],
    section: 'growth',
    children: [
      { label: 'Reports', path: '/dashboard/reports', icon: FileText, roles: ['master_admin'] },
      { label: 'Testimonials', path: '/dashboard/testimonials', icon: Quote, roles: ['master_admin'] },
      { label: 'Campaigns', icon: Sparkles, roles: ['master_admin'], disabled: true, badge: 'Coming soon' },
      { label: 'Leads', icon: UserCheck, roles: ['master_admin'], disabled: true, badge: 'Coming soon' },
      { label: 'Referrals', icon: TrendingUp, roles: ['master_admin'], disabled: true, badge: 'Coming soon' },
    ],
  },
  {
    label: 'Website Management',
    icon: Globe,
    roles: ['master_admin'],
    section: 'website',
    children: [
      { label: 'Website Overview', path: '/dashboard/website/overview', icon: Eye, roles: ['master_admin'] },
      { label: 'Pages & Layouts', path: '/dashboard/website/pages', icon: Grid3x3, roles: ['master_admin'] },
      { label: 'Navigation & Menus', path: '/dashboard/website/navigation', icon: Menu, roles: ['master_admin'] },
      { label: 'Content', path: '/dashboard/website/content', icon: MessageSquare, roles: ['master_admin'] },
      { label: 'Media Library', path: '/dashboard/website/media', icon: Camera, roles: ['master_admin'] },
      { label: 'SEO & Metadata', path: '/dashboard/website/seo', icon: Search, roles: ['master_admin'] },
      { label: 'Blog & News', path: '/dashboard/website/blog', icon: BookOpen, roles: ['master_admin'] },
      { label: 'Promotions & Banners', path: '/dashboard/website/promotions', icon: Bell, roles: ['master_admin'] },
      { label: 'Forms & Lead Capture', path: '/dashboard/website/forms', icon: UserCheck, roles: ['master_admin'] },
      { label: 'Brand Assets', path: '/dashboard/website/branding', icon: Palette, roles: ['master_admin'] },
      { label: 'Integrations', path: '/dashboard/website/integrations', icon: Code2, roles: ['master_admin'] },
      { label: 'Tracking & Analytics', path: '/dashboard/website/analytics', icon: BarChart3, roles: ['master_admin'] },
    ],
  },
  {
    label: 'Security',
    icon: Shield,
    roles: ['master_admin'],
    section: 'security',
    children: [
      { label: 'Security Center', icon: Shield, roles: ['master_admin'], disabled: true, badge: 'Coming soon' },
      { label: 'Access Control', icon: UserCog, roles: ['master_admin'], disabled: true, badge: 'Coming soon' },
      { label: 'Roles & Permissions', icon: UserCog, roles: ['master_admin'], disabled: true, badge: 'Coming soon' },
      { label: 'API Keys', icon: Code2, roles: ['master_admin'], disabled: true, badge: 'Coming soon' },
      { label: 'Sessions', icon: Lock, roles: ['master_admin'], disabled: true, badge: 'Coming soon' },
      { label: '2FA Policies', icon: Lock, roles: ['master_admin'], disabled: true, badge: 'Coming soon' },
      { label: 'IP Allowlist', icon: Server, roles: ['master_admin'], disabled: true, badge: 'Coming soon' },
      { label: 'Data Retention', icon: Database, roles: ['master_admin'], disabled: true, badge: 'Coming soon' },
    ],
  },
  {
    label: 'System',
    icon: Server,
    roles: ['master_admin'],
    section: 'system',
    children: [
      {
        label: 'Invoice format',
        path: '/dashboard/settings#invoice-format',
        icon: Receipt,
        roles: ['master_admin'],
      },
      { label: 'Platform Settings', path: '/dashboard/settings', icon: Settings, roles: ['master_admin'] },
      { label: 'Feature Flags', icon: Zap, roles: ['master_admin'], disabled: true, badge: 'Coming soon' },
      { label: 'Backups', icon: Database, roles: ['master_admin'], disabled: true, badge: 'Coming soon' },
      { label: 'Environments', icon: Server, roles: ['master_admin'], disabled: true, badge: 'Coming soon' },
      { label: 'System Health', icon: Activity, roles: ['master_admin'], disabled: true, badge: 'Coming soon' },
      { label: 'Logs', icon: FileText, roles: ['master_admin'], disabled: true, badge: 'Coming soon' },
    ],
  },
  {
    label: 'Account',
    icon: UserCircle,
    roles: ['master_admin'],
    section: 'account',
    children: [
      { label: 'Profile', path: '/dashboard/profile', icon: UserCircle, roles: ['master_admin'] },
      { label: 'Preferences', path: '/dashboard/preferences', icon: Palette, roles: ['master_admin'] },
    ],
  },
];

// Gym admin sidebar: only include routes that exist for gym_admin.
const gymAdminNav: NavItem[] = [
  {
    label: 'Overview',
    icon: LayoutDashboard,
    roles: ['gym_admin'],
    section: 'overview',
    children: [{ label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['gym_admin'] }],
  },
  {
    label: 'People',
    icon: Users,
    roles: ['gym_admin'],
    section: 'people',
    children: [
      { label: 'Approvals', path: '/dashboard/approvals', icon: UserCheck, roles: ['gym_admin'] },
      { label: 'Members', path: '/dashboard/members', icon: Users, roles: ['gym_admin'] },
      { label: 'Trainers', path: '/dashboard/trainers', icon: GraduationCap, roles: ['gym_admin'] },
    ],
  },
  {
    label: 'Subscriptions',
    icon: Crown,
    roles: ['gym_admin'],
    section: 'subscriptions',
    children: [
      { label: 'Billing', path: '/dashboard/billing', icon: FileText, roles: ['gym_admin'] },
      { label: 'Current plan', path: '/dashboard/billing/current-plan', icon: Crown, roles: ['gym_admin'] },
      { label: 'Upgrade / renew', path: '/dashboard/billing/upgrade', icon: TrendingUp, roles: ['gym_admin'] },
    ],
  },
  {
    label: 'Revenue',
    icon: Receipt,
    roles: ['gym_admin'],
    section: 'revenue',
    children: [
      { label: 'Memberships', path: '/dashboard/memberships', icon: CreditCard, roles: ['gym_admin'] },
      { label: 'Payments', path: '/dashboard/payments', icon: Receipt, roles: ['gym_admin'] },
      { label: 'Invoices', icon: FileText, roles: ['gym_admin'], disabled: true, badge: 'Coming soon' },
      { label: 'Refunds', icon: ArrowRight, roles: ['gym_admin'], disabled: true, badge: 'Coming soon' },
      { label: 'Payouts', icon: DollarSign, roles: ['gym_admin'], disabled: true, badge: 'Coming soon' },
    ],
  },
  {
    label: 'Operations',
    icon: MessageSquare,
    roles: ['gym_admin'],
    section: 'operations',
    children: [
      { label: 'Support Tickets', path: '/dashboard/support-tickets', icon: Headphones, roles: ['gym_admin'] },
      { label: 'Announcements', path: '/dashboard/announcements', icon: Bell, roles: ['gym_admin'] },
    ],
  },
  {
    label: 'Plans',
    icon: Brain,
    roles: ['gym_admin'],
    section: 'plans',
    children: [
      { label: 'AI Plans', path: '/dashboard/ai-plans', icon: Brain, roles: ['gym_admin'] },
      { label: 'Week plans', path: '/dashboard/plans/week', icon: CalendarDays, roles: ['gym_admin'] },
      { label: 'Week meals', path: '/dashboard/plans/week-meals', icon: Apple, roles: ['gym_admin'] },
      { label: 'AI meals', path: '/dashboard/plans/ai-meals', icon: Sparkles, roles: ['gym_admin'] },
    ],
  },
  {
    label: 'Account',
    icon: UserCircle,
    roles: ['gym_admin'],
    section: 'account',
    children: [
      { label: 'Profile', path: '/dashboard/profile', icon: UserCircle, roles: ['gym_admin'] },
      { label: 'Gym Profile', path: '/dashboard/gym-profile', icon: Building2, roles: ['gym_admin'] },
      { label: 'Preferences', path: '/dashboard/preferences', icon: Palette, roles: ['gym_admin'] },
      { label: 'Notifications', path: '/dashboard/notifications', icon: Bell, roles: ['gym_admin'] },
      { label: 'Settings', path: '/dashboard/settings', icon: Settings, roles: ['gym_admin'] },
    ],
  },
];

// Fallback navigation for other roles
const allNavItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['master_admin', 'gym_admin', 'trainer', 'member'], section: 'overview' },
  { label: 'Gyms', path: '/dashboard/gyms', icon: Building2, roles: ['master_admin'], section: 'platform' },
  { label: 'Subscriptions', path: '/dashboard/subscriptions', icon: Crown, roles: ['master_admin'], section: 'platform' },
  { label: 'Platform Users', path: '/dashboard/users', icon: UserCog, roles: ['master_admin'], section: 'platform' },
  { label: 'Members', path: '/dashboard/members', icon: Users, roles: ['master_admin', 'gym_admin', 'trainer'], section: 'platform' },
  { label: 'Reports', path: '/dashboard/reports', icon: BarChart3, roles: ['master_admin'], section: 'analytics' },
  { label: 'Plans & Pricing', path: '/dashboard/plans', icon: IndianRupee, roles: ['master_admin'], section: 'platform' },
  { label: 'Coupon codes', path: '/dashboard/coupons', icon: TicketPercent, roles: ['master_admin'], section: 'platform' },
  { label: 'Support Tickets', path: '/dashboard/support-tickets', icon: Headphones, roles: ['master_admin'], section: 'support' },
  { label: 'Testimonials', path: '/dashboard/testimonials', icon: Quote, roles: ['master_admin'], section: 'platform' },
  { label: 'Trainers', path: '/dashboard/trainers', icon: GraduationCap, roles: ['gym_admin'], section: 'gym' },
  { label: 'Memberships', path: '/dashboard/memberships', icon: CreditCard, roles: ['gym_admin'], section: 'gym' },
  { label: 'Payments', path: '/dashboard/payments', icon: Receipt, roles: ['gym_admin'], section: 'gym' },
  { label: 'AI Plans', path: '/dashboard/ai-plans', icon: Brain, roles: ['gym_admin', 'trainer', 'member'], section: 'plans' },
  { label: 'Week plans', path: '/dashboard/plans/week', icon: CalendarDays, roles: ['gym_admin', 'trainer'], section: 'plans' },
  { label: 'Week meals', path: '/dashboard/plans/week-meals', icon: Apple, roles: ['gym_admin', 'trainer', 'member'], section: 'plans' },
  { label: 'AI meals', path: '/dashboard/plans/ai-meals', icon: Sparkles, roles: ['gym_admin', 'trainer', 'member'], section: 'plans' },
  { label: 'Support', path: '/dashboard/support', icon: Headphones, roles: ['trainer', 'member'], section: 'support' },
  { label: 'Workout Plans', path: '/dashboard/workouts', icon: Activity, roles: ['member'], section: 'member' },
  { label: 'Meal Plans', path: '/dashboard/meals', icon: Apple, roles: ['member'], section: 'member' },
  { label: 'Fitness Tracker', path: '/dashboard/fitness', icon: Activity, roles: ['member'], section: 'member' },
  { label: 'Health & Wellness', path: '/dashboard/health', icon: HeartPulse, roles: ['member'], section: 'member' },
  { label: 'My Trainer', path: '/dashboard/my-trainer', icon: UserCheck, roles: ['member'], section: 'member' },
  {
    label: 'Notifications',
    path: '/dashboard/notifications',
    icon: Bell,
    roles: ['trainer', 'member'],
    section: 'account',
  },
  { label: 'Profile', path: '/dashboard/profile', icon: UserCircle, roles: ['master_admin', 'gym_admin', 'trainer', 'member'], section: 'account' },
  { label: 'Settings', path: '/dashboard/settings', icon: Settings, roles: ['master_admin', 'gym_admin'], section: 'account' },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const { unreadCount, recent, markRead, markAllRead } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedMenus, setExpandedMenus] = useState<Set<string>>(() => {
    const saved = sessionStorage.getItem('gympoint-expanded-menus');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });
  const sidebarScrollRef = useRef<HTMLDivElement | null>(null);

  // Billing modal (gym_admin trial/grace/expired)
  const [billingGym, setBillingGym] = useState<Gym | null>(null);
  const [billingPlans, setBillingPlans] = useState<PricingPlan[]>([]);
  const [billingLoading, setBillingLoading] = useState(false);
  /** False until first gym+plans fetch completes — avoids modal flash while gym is still null. */
  const [billingBootstrapped, setBillingBootstrapped] = useState(false);
  const [billingOpen, setBillingOpen] = useState(false);
  const [enterprisePlan, setEnterprisePlan] = useState<PricingPlan | null>(null);
  const [modalBillingCycle, setModalBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const billing = useMemo(() => computeBillingState(billingGym), [billingGym]);

  const loadBilling = async () => {
    if (user?.role !== 'gym_admin') {
      setBillingBootstrapped(true);
      return;
    }
    setBillingLoading(true);
    try {
      const [gymSettled, plans] = await Promise.all([
        gymService
          .me()
          .then((r) => ({ ok: true as const, data: r.data }))
          .catch(() => ({ ok: false as const })),
        fetchSubscriptionPlans(),
      ]);
      if (gymSettled.ok) setBillingGym(gymSettled.data);
      else setBillingGym(null);
      setBillingPlans(plans);
    } finally {
      setBillingLoading(false);
      setBillingBootstrapped(true);
    }
  };

  const loadBillingRef = useRef(loadBilling);
  loadBillingRef.current = loadBilling;

  useEffect(() => {
    if (user?.role !== 'gym_admin') return;
    return subscribeCheckoutResults((p) => {
      void loadBillingRef.current();
      const variant = p.status === 'success' ? 'default' : p.status === 'cancelled' ? 'default' : 'destructive';
      toast({ title: p.title, description: p.description, variant });
      try {
        window.focus();
      } catch {
        // ignore
      }
    });
  }, [user?.role, toast]);

  useEffect(() => {
    if (user?.role !== 'gym_admin') {
      setBillingBootstrapped(true);
      return;
    }
    void loadBilling();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.role]);

  useEffect(() => {
    if (user?.role !== 'gym_admin') return;
    if (!billingBootstrapped) return;
    if (billing.state === 'expired') {
      setBillingOpen(true);
      return;
    }
    if (billing.state === 'trial' || billing.state === 'grace') {
      if (shouldShowTrialGraceBillingReminder()) setBillingOpen(true);
      return;
    }
    if (isInPaidRenewalWindow(billing)) {
      if (shouldShowRenewalBillingReminder()) setBillingOpen(true);
      return;
    }
    if (isActivePaidOutsideRenewalWindow(billing)) {
      setBillingOpen(false);
    }
    // Intentionally not depending on full `billing` object identity from useMemo.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only state + daysLeft drive modal policy
  }, [billing.state, billing.daysLeft, user?.role, billingBootstrapped]);

  // Persist expanded menus state
  useEffect(() => {
    sessionStorage.setItem('gympoint-expanded-menus', JSON.stringify(Array.from(expandedMenus)));
  }, [expandedMenus]);

  const persistSidebarScroll = () => {
    const el = sidebarScrollRef.current;
    if (!el) return;
    sessionStorage.setItem('gympoint-sidebar-scroll', String(el.scrollTop));
  };

  // Persist sidebar scroll position on ANY navigation (not only sidebar clicks).
  // This prevents the sidebar from snapping to top when navigating via header dropdown (Profile/Settings).
  useEffect(() => {
    return () => {
      persistSidebarScroll();
    };
  }, [location.pathname]);

  useEffect(() => {
    const el = sidebarScrollRef.current;
    if (!el) return;
    const handleScroll = () => {
      sessionStorage.setItem('gympoint-sidebar-scroll', String(el.scrollTop));
    };
    el.addEventListener('scroll', handleScroll);
    return () => {
      handleScroll();
      el.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useLayoutEffect(() => {
    const el = sidebarScrollRef.current;
    if (!el) return;
    const saved = sessionStorage.getItem('gympoint-sidebar-scroll');
    if (!saved) return;
    const nextTop = Number(saved);
    if (Number.isNaN(nextTop)) return;
    requestAnimationFrame(() => {
      el.scrollTop = nextTop;
    });
  }, [location.pathname]);

  // Get navigation based on user role
  const getNavigation = (): NavItem[] => {
    if (user?.role === 'master_admin') {
      return masterAdminNav.filter(item => item.roles.includes(user.role));
    }
    if (user?.role === 'gym_admin') {
      return gymAdminNav.filter(item => item.roles.includes(user.role));
    }
    return allNavItems.filter(item => user && item.roles.includes(user.role)) as NavItem[];
  };

  const navItems = getNavigation();

  function findActiveParents(items: NavItem[], path: string, parents: string[] = []): string[] {
    for (const item of items) {
      const nextParents = [...parents, item.label];
      if (item.path && item.path === path) return parents;
      if (item.children && item.children.length > 0) {
        const found = findActiveParents(item.children, path, nextParents);
        if (found.length > 0) return nextParents.slice(0, -1);
        // special case: section routes under /dashboard/website/:section
        if (path.startsWith('/dashboard/website') && item.label === 'Website Management') {
          return parents;
        }
      }
    }
    return [];
  }

  // Auto-expand parent menus for current route (improves UX on all devices).
  useEffect(() => {
    const parents = findActiveParents(navItems, location.pathname);
    if (location.pathname.startsWith('/dashboard/website')) parents.push('Website Management');
    if (
      location.pathname.startsWith('/dashboard/subscriptions') ||
      location.pathname.startsWith('/dashboard/billing') ||
      location.pathname === '/dashboard/plans' ||
      location.pathname === '/dashboard/coupons'
    ) {
      parents.push('Subscriptions');
    }
    if (parents.length === 0) return;
    setExpandedMenus((prev) => {
      const next = new Set(prev);
      parents.forEach((p) => next.add(p));
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  // Flatten all navigation items for search
  const flattenNavItems = (items: NavItem[]): NavItem[] => {
    return items.reduce<NavItem[]>((acc, item) => {
      acc.push(item);
      if (item.children) {
        acc.push(...flattenNavItems(item.children));
      }
      return acc;
    }, []);
  };

  const flattenedItems = flattenNavItems(navItems);
  const searchableItems = useMemo(() => {
    return flattenedItems
      .filter((i) => Boolean(i.path) && !i.disabled)
      .map((i) => ({
        key: i.path!,
        label: i.label,
        path: i.path!,
        icon: i.icon,
        section: i.section || 'other',
      }));
  }, [flattenedItems]);

  const searchGroups = useMemo(() => {
    const groups: Record<string, typeof searchableItems> = {};
    searchableItems.forEach((i) => {
      const k = i.section;
      if (!groups[k]) groups[k] = [];
      groups[k].push(i);
    });
    Object.values(groups).forEach((arr) => arr.sort((a, b) => a.label.localeCompare(b.label)));
    return groups;
  }, [searchableItems]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isK = e.key.toLowerCase() === 'k';
      const isShortcut = (e.metaKey || e.ctrlKey) && isK;
      if (!isShortcut) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isTyping = tag === 'input' || tag === 'textarea' || (target as HTMLElement | null)?.isContentEditable;
      if (isTyping) return;
      e.preventDefault();
      setSearchOpen(true);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const toggleMenu = (label: string) => {
    const newExpanded = new Set(expandedMenus);
    if (newExpanded.has(label)) {
      newExpanded.delete(label);
    } else {
      newExpanded.add(label);
    }
    setExpandedMenus(newExpanded);
  };

  const isMenuOpen = (label: string) => expandedMenus.has(label);

  const isItemActive = (item: NavItem): boolean => {
    if (item.path) {
      if (location.pathname === item.path) return true;
      if (item.path === '/dashboard/subscriptions/plans' && location.pathname === '/dashboard/plans') return true;
    }
    if (item.children) {
      return item.children.some((child) => isItemActive(child));
    }
    return false;
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const groupedNav = useMemo(() => {
    // `masterAdminNav` is already ordered professionally; preserve that order.
    // For other roles, keep original section order.
    if (user?.role === 'master_admin') {
      return navItems.map((item) => [item.label, [item]] as const);
    }
    const groups = new Map<string, NavItem[]>();
    for (const item of navItems) {
      const key = item.section || 'other';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(item);
    }
    return Array.from(groups.entries());
  }, [navItems, user?.role]);

  return (
    <SidebarProvider defaultOpen>
      <Sidebar collapsible="icon">
        <SidebarHeader className="h-16 flex items-center px-3">
          <SidebarBrand />
        </SidebarHeader>
        <SidebarSeparator />
        <ShadSidebarContent
          ref={sidebarScrollRef}
          className="py-2 overflow-y-auto overflow-x-hidden [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          style={{ scrollbarWidth: 'none' }}
        >
          {groupedNav.map(([section, items], idx) => (
            <div key={section}>
              <SidebarMenu className="px-2">
                {items.map((item) => {
                  const hasChildren = item.children && item.children.length > 0;
                  const active = isItemActive(item);
                  const open = isMenuOpen(item.label);

                  if (hasChildren) {
                    return (
                      <SidebarMenuItem key={item.label}>
                        <SidebarMenuButton
                          onClick={() => toggleMenu(item.label)}
                          isActive={active}
                        >
                          <item.icon />
                          <span>{item.label}</span>
                          <ChevronDown className={`ml-auto transition-transform ${open ? 'rotate-180' : ''}`} />
                        </SidebarMenuButton>
                        {open && (
                          <SidebarMenuSub>
                            {item.children!.map((child) => (
                              <SidebarMenuSubItem key={child.label}>
                                {child.disabled || !child.path ? (
                                  <SidebarMenuSubButton
                                    isActive={false}
                                    aria-disabled="true"
                                    className="opacity-60 cursor-not-allowed"
                                    onClick={(e) => e.preventDefault()}
                                  >
                                    <child.icon />
                                    <span>{child.label}</span>
                                    {child.badge && (
                                      <span className="ml-auto text-[10px] rounded-full border border-border bg-muted px-2 py-0.5 text-muted-foreground">
                                        {child.badge}
                                      </span>
                                    )}
                                  </SidebarMenuSubButton>
                                ) : (
                                  <SidebarMenuSubButton asChild isActive={location.pathname === child.path}>
                                    <Link to={child.path} onClick={persistSidebarScroll}>
                                      <child.icon />
                                      <span>{child.label}</span>
                                    </Link>
                                  </SidebarMenuSubButton>
                                )}
                              </SidebarMenuSubItem>
                            ))}
                          </SidebarMenuSub>
                        )}
                      </SidebarMenuItem>
                    );
                  }

                  return (
                    <SidebarMenuItem key={item.path || item.label}>
                      {item.disabled || !item.path ? (
                        <SidebarMenuButton
                          isActive={false}
                          aria-disabled="true"
                          className="opacity-60 cursor-not-allowed"
                          onClick={(e) => e.preventDefault()}
                        >
                          <item.icon />
                          <span>{item.label}</span>
                          {item.badge && (
                            <span className="ml-auto text-[10px] rounded-full border border-border bg-muted px-2 py-0.5 text-muted-foreground">
                              {item.badge}
                            </span>
                          )}
                        </SidebarMenuButton>
                      ) : (
                        <SidebarMenuButton asChild isActive={location.pathname === item.path}>
                          <Link to={item.path} onClick={persistSidebarScroll}>
                            <item.icon />
                            <span>{item.label}</span>
                          </Link>
                        </SidebarMenuButton>
                      )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
              {idx < groupedNav.length - 1 && <SidebarSeparator className="my-2" />}
            </div>
          ))}
        </ShadSidebarContent>
        <SidebarFooter className="p-2">
          {user && (
            <SidebarAccountFooter
              name={user.name}
              role={user.role}
              imageUrl={user.profile_image_url}
            />
          )}
          <SidebarMenu className="px-1">
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => setLogoutOpen(true)}>
                <LogOut />
                <span>Logout</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset className="min-h-screen max-h-screen overflow-hidden">
        <header className="sticky top-0 z-50 border-b border-border bg-card/90 backdrop-blur supports-[backdrop-filter]:bg-card/70 shrink-0 min-w-0 overflow-hidden">
          <div className="h-14 sm:h-14 md:h-16 flex items-center justify-between gap-2 px-3 sm:px-4 md:px-6 min-w-0">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <SidebarTrigger className="md:hidden" />
              <SidebarTrigger className="hidden md:flex" />
              <h1 className="font-display text-sm sm:text-base md:text-lg font-semibold text-foreground truncate">
                {flattenedItems.find((n) => n.path === location.pathname)?.label || 'Dashboard'}
              </h1>
            </div>
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-full shrink-0"
                onClick={() => setSearchOpen(true)}
                title="Search (⌘K / Ctrl+K)"
                aria-label="Search dashboard pages"
              >
                <Search className="w-4 h-4" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-full relative shrink-0"
                    aria-label="Notifications"
                    title="Notifications"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span
                        className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center"
                        aria-label={`${unreadCount} unread notifications`}
                      >
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[360px] max-w-[calc(100vw-2rem)] p-0 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
                    <div className="min-w-0">
                      <div className="font-semibold text-foreground">Notifications</div>
                      <div className="text-xs text-muted-foreground">{unreadCount} unread</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8"
                        onClick={() => markAllRead()}
                        disabled={unreadCount === 0}
                      >
                        Mark all read
                      </Button>
                      <Button
                        size="sm"
                        className="h-8 gradient-primary border-0 text-primary-foreground"
                        onClick={() => navigate('/dashboard/notifications')}
                      >
                        View more
                      </Button>
                    </div>
                  </div>
                  <div className="max-h-[340px] overflow-y-auto">
                    {recent(6).length === 0 ? (
                      <div className="px-4 py-10 text-sm text-muted-foreground text-center">
                        No notifications yet.
                      </div>
                    ) : (
                      <ul className="divide-y divide-border">
                        {recent(6).map((n) => (
                          <li key={n.id}>
                            <button
                              type="button"
                              className="w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors"
                              onClick={() => {
                                markRead(n.id);
                                navigate(n.href || '/dashboard/notifications');
                              }}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    {!n.readAt && <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />}
                                    <span className="font-medium text-foreground truncate">{n.title}</span>
                                  </div>
                                  <div className="text-xs text-muted-foreground mt-1 line-clamp-2">{n.message}</div>
                                </div>
                                <div className="text-[11px] text-muted-foreground shrink-0">
                                  {new Date(n.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                                </div>
                              </div>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-1.5 sm:gap-2 rounded-full pl-1 pr-1.5 sm:pr-2 h-9 min-w-0">
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarImage src={user?.profile_image_url ?? undefined} alt={user?.name ?? 'User'} />
                      <AvatarFallback className="gradient-primary text-primary-foreground text-sm font-bold">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    {user && (
                      <div className="hidden sm:flex flex-col items-start text-xs text-left max-w-[120px] min-w-0">
                        <span className="font-medium text-foreground leading-tight truncate w-full">{user.name}</span>
                        <span className="text-muted-foreground capitalize text-[11px] leading-tight truncate w-full">{user.role.replace('_', ' ')}</span>
                      </div>
                    )}
                    <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 hidden sm:block" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 max-w-[calc(100vw-2rem)]">
                  <DropdownMenuLabel>
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar className="h-9 w-9 shrink-0">
                        <AvatarImage src={user?.profile_image_url ?? undefined} alt={user?.name ?? 'User'} />
                        <AvatarFallback className="gradient-primary text-primary-foreground font-bold">
                          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col min-w-0">
                        <span className="font-medium truncate">{user?.name}</span>
                        <span className="text-xs text-muted-foreground font-normal truncate">{user?.email}</span>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard/profile" className="flex items-center gap-2 cursor-pointer">
                      <UserCircle className="w-4 h-4 shrink-0" /> Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard/settings" className="flex items-center gap-2 cursor-pointer">
                      <Settings className="w-4 h-4 shrink-0" /> Settings
                    </Link>
                  </DropdownMenuItem>
                  {user?.role === 'master_admin' && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link to="/dashboard/notifications" className="flex items-center gap-2 cursor-pointer">
                          <Bell className="w-4 h-4 shrink-0" /> Notifications
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive cursor-pointer"
                    onClick={() => setLogoutOpen(true)}
                  >
                    <LogOut className="w-4 h-4 mr-2 shrink-0" /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>
        <main className="flex-1 min-h-0 min-w-0 w-full max-w-full p-3 sm:p-4 md:p-6 overflow-y-auto overflow-x-hidden">
          {children}
        </main>

        {user?.role === 'gym_admin' && (
          <Suspense fallback={null}>
            <LazyGymAdminChoosePlanDialog
              open={billingOpen}
              onOpenChange={(open) => {
                if (user?.role === 'gym_admin' && billing.state === 'expired') return;
                setBillingOpen(open);
              }}
              billing={billing}
              plans={billingPlans}
              loading={billingLoading}
              cycle={modalBillingCycle}
              onCycleChange={setModalBillingCycle}
              onCheckout={(p, c) => {
                setBillingOpen(false);
                navigate(`/dashboard/billing/checkout?planId=${encodeURIComponent(p.id)}&cycle=${c}`);
              }}
              onEnterprise={(p) => {
                setBillingOpen(false);
                setEnterprisePlan(p);
              }}
              onGoBillingPage={() => {
                setBillingOpen(false);
                navigate('/dashboard/billing');
              }}
              onRemindLater={() => setBillingOpen(false)}
              onLogout={() => {
                setBillingOpen(false);
                setLogoutOpen(true);
              }}
            />

            <LazyEnterpriseEnrollmentDialog
              plan={enterprisePlan}
              open={enterprisePlan != null}
              onOpenChange={(o) => {
                if (!o) setEnterprisePlan(null);
              }}
              gymName={billingGym?.name}
              onSubmitted={() => {
                setEnterprisePlan(null);
                void loadBilling();
              }}
            />
          </Suspense>
        )}

        <Dialog open={logoutOpen} onOpenChange={setLogoutOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Log out</DialogTitle>
              <DialogDescription>
                Are you sure you want to log out of your GymPoint dashboard?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setLogoutOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  setLogoutOpen(false);
                  handleLogout();
                }}
              >
                Log out
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <CommandDialog
          open={searchOpen}
          onOpenChange={(open) => {
            setSearchOpen(open);
            if (!open) setSearchQuery('');
          }}
        >
          <div className="border-b border-border bg-card/60">
            <CommandInput
              placeholder="Search dashboard…"
              value={searchQuery}
              onValueChange={setSearchQuery}
              autoFocus
            />
            <div className="px-3 py-2 text-[11px] text-muted-foreground flex items-center justify-between">
              <span>Tip: ⌘K / Ctrl+K</span>
              <span>Enter to open • Esc to close</span>
            </div>
          </div>
          <CommandList className="max-h-[420px]">
            <CommandEmpty>No results found.</CommandEmpty>

            <CommandGroup heading="Quick actions">
              <CommandItem
                value="Dashboard"
                onSelect={() => {
                  setSearchOpen(false);
                  navigate('/dashboard');
                }}
              >
                <LayoutDashboard />
                <span>Dashboard</span>
              </CommandItem>
              <CommandItem
                value="Profile"
                onSelect={() => {
                  setSearchOpen(false);
                  navigate('/dashboard/profile');
                }}
              >
                <UserCircle />
                <span>Profile</span>
              </CommandItem>
              <CommandItem
                value="Settings"
                onSelect={() => {
                  setSearchOpen(false);
                  navigate('/dashboard/settings');
                }}
              >
                <Settings />
                <span>Settings</span>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            {Object.entries(searchGroups).map(([section, items]) => (
              <CommandGroup key={section} heading={section.replace(/^\w/, (c) => c.toUpperCase())}>
                {items.map((item) => (
                  <CommandItem
                    key={item.key}
                    value={`${item.label} ${item.path}`}
                    onSelect={() => {
                      setSearchOpen(false);
                      navigate(item.path);
                    }}
                  >
                    <item.icon />
                    <span className="flex-1">{item.label}</span>
                    <span className="text-[11px] text-muted-foreground truncate max-w-[140px]">
                      {item.path.replace('/dashboard', '') || '/'}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </CommandDialog>
      </SidebarInset>
    </SidebarProvider>
  );
}
