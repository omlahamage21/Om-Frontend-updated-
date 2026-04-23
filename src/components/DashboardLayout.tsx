import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard, Users, CreditCard, Receipt, MessageSquare,
  Brain, Settings, LogOut, Menu, ChevronLeft, Building2,
  UserCheck, Apple, Activity, HeartPulse, GraduationCap, Crown, Camera, X,
  UserCog, BarChart3, Headphones, FileText, Bell, IndianRupee, Quote,
  Search, ChevronDown, UserCircle, Globe, Palette, ShieldCheck,
  Zap, TrendingUp, Lock, DollarSign, Package, AlertCircle, BookOpen,
  Code2, Database, Server, Eye, Shield, Grid3x3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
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
import gymPointLogo from '@/assets/gympoint-logo.png';

type NavItem = {
  label: string;
  path?: string;
  icon: any;
  roles: string[];
  children?: NavItem[];
  section?: string;
};

const masterAdminNav: NavItem[] = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
    roles: ['master_admin'],
    section: 'overview',
  },
  {
    label: 'Business Management',
    icon: Building2,
    roles: ['master_admin'],
    section: 'business',
    children: [
      {
        label: 'Gyms',
        path: '/dashboard/gyms',
        icon: Building2,
        roles: ['master_admin'],
      },
      {
        label: 'Memberships',
        path: '/dashboard/memberships',
        icon: CreditCard,
        roles: ['master_admin'],
      },
      {
        label: 'Subscriptions',
        path: '/dashboard/subscriptions',
        icon: Crown,
        roles: ['master_admin'],
      },
      {
        label: 'Plans & Pricing',
        path: '/dashboard/plans',
        icon: IndianRupee,
        roles: ['master_admin'],
      },
    ],
  },
  {
    label: 'Users & Access',
    icon: Users,
    roles: ['master_admin'],
    section: 'users',
    children: [
      {
        label: 'Platform Users',
        path: '/dashboard/users',
        icon: UserCog,
        roles: ['master_admin'],
      },
      {
        label: 'Members',
        path: '/dashboard/members',
        icon: Users,
        roles: ['master_admin'],
      },
      {
        label: 'Trainers',
        path: '/dashboard/trainers',
        icon: GraduationCap,
        roles: ['master_admin'],
      },
    ],
  },
  {
    label: 'Revenue & Finance',
    icon: DollarSign,
    roles: ['master_admin'],
    section: 'finance',
    children: [
      {
        label: 'Payments',
        path: '/dashboard/payments',
        icon: Receipt,
        roles: ['master_admin'],
      },
      {
        label: 'Financial Reports',
        path: '/dashboard/financial-reports',
        icon: BarChart3,
        roles: ['master_admin'],
      },
      {
        label: 'Invoices',
        path: '/dashboard/invoices',
        icon: FileText,
        roles: ['master_admin'],
      },
    ],
  },
  {
    label: 'Analytics & Insights',
    icon: BarChart3,
    roles: ['master_admin'],
    section: 'analytics',
    children: [
      {
        label: 'Reports',
        path: '/dashboard/reports',
        icon: FileText,
        roles: ['master_admin'],
      },
      {
        label: 'Performance Metrics',
        path: '/dashboard/metrics',
        icon: TrendingUp,
        roles: ['master_admin'],
      },
      {
        label: 'User Insights',
        path: '/dashboard/insights',
        icon: Eye,
        roles: ['master_admin'],
      },
    ],
  },
  {
    label: 'Content & Engagement',
    icon: MessageSquare,
    roles: ['master_admin'],
    section: 'content',
    children: [
      {
        label: 'Testimonials',
        path: '/dashboard/testimonials',
        icon: Quote,
        roles: ['master_admin'],
      },
      {
        label: 'News & Updates',
        path: '/dashboard/news',
        icon: BookOpen,
        roles: ['master_admin'],
      },
      {
        label: 'Announcements',
        path: '/dashboard/announcements',
        icon: Bell,
        roles: ['master_admin'],
      },
    ],
  },
  {
    label: 'Website Management',
    icon: Globe,
    roles: ['master_admin'],
    section: 'website',
    children: [
      {
        label: 'Website Overview',
        path: '/dashboard/website/overview',
        icon: Eye,
        roles: ['master_admin'],
      },
      {
        label: 'Pages & Layouts',
        path: '/dashboard/website/pages',
        icon: Grid3x3,
        roles: ['master_admin'],
      },
      {
        label: 'Navigation & Menus',
        path: '/dashboard/website/navigation',
        icon: Menu,
        roles: ['master_admin'],
      },
      {
        label: 'Content',
        path: '/dashboard/website/content',
        icon: MessageSquare,
        roles: ['master_admin'],
      },
      {
        label: 'Media Library',
        path: '/dashboard/website/media',
        icon: Camera,
        roles: ['master_admin'],
      },
      {
        label: 'SEO & Metadata',
        path: '/dashboard/website/seo',
        icon: Search,
        roles: ['master_admin'],
      },
      {
        label: 'Blog & News',
        path: '/dashboard/website/blog',
        icon: BookOpen,
        roles: ['master_admin'],
      },
      {
        label: 'Promotions & Banners',
        path: '/dashboard/website/promotions',
        icon: Bell,
        roles: ['master_admin'],
      },
      {
        label: 'Forms & Lead Capture',
        path: '/dashboard/website/forms',
        icon: UserCheck,
        roles: ['master_admin'],
      },
      {
        label: 'Brand Assets',
        path: '/dashboard/website/branding',
        icon: Palette,
        roles: ['master_admin'],
      },
      {
        label: 'Integrations',
        path: '/dashboard/website/integrations',
        icon: Code2,
        roles: ['master_admin'],
      },
      {
        label: 'Tracking & Analytics',
        path: '/dashboard/website/analytics',
        icon: BarChart3,
        roles: ['master_admin'],
      },
    ],
  },
  {
    label: 'Support & Operations',
    icon: Headphones,
    roles: ['master_admin'],
    section: 'support',
    children: [
      {
        label: 'Support Tickets',
        path: '/dashboard/support-tickets',
        icon: Headphones,
        roles: ['master_admin'],
      },
      {
        label: 'Inquiries',
        path: '/dashboard/inquiries',
        icon: MessageSquare,
        roles: ['master_admin'],
      },
      {
        label: 'Audit Log',
        path: '/dashboard/audit-log',
        icon: Database,
        roles: ['master_admin'],
      },
      {
        label: 'Notifications',
        path: '/dashboard/notifications',
        icon: Bell,
        roles: ['master_admin'],
      },
    ],
  },
  {
    label: 'Security & Compliance',
    icon: Shield,
    roles: ['master_admin'],
    section: 'security',
    children: [
      {
        label: 'Legal & Compliance',
        path: '/dashboard/website/legal',
        icon: ShieldCheck,
        roles: ['master_admin'],
      },
      {
        label: 'Security Settings',
        path: '/dashboard/security',
        icon: Lock,
        roles: ['master_admin'],
      },
      {
        label: 'Access Control',
        path: '/dashboard/access-control',
        icon: UserCog,
        roles: ['master_admin'],
      },
      {
        label: 'API Keys',
        path: '/dashboard/api-keys',
        icon: Code2,
        roles: ['master_admin'],
      },
    ],
  },
  {
    label: 'System Settings',
    path: '/dashboard/settings',
    icon: Settings,
    roles: ['master_admin'],
    section: 'system',
  },
  {
    label: 'Profile',
    path: '/dashboard/profile',
    icon: UserCircle,
    roles: ['master_admin'],
    section: 'account',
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
  { label: 'Support Tickets', path: '/dashboard/support-tickets', icon: Headphones, roles: ['master_admin'], section: 'support' },
  { label: 'Testimonials', path: '/dashboard/testimonials', icon: Quote, roles: ['master_admin'], section: 'platform' },
  { label: 'Trainers', path: '/dashboard/trainers', icon: GraduationCap, roles: ['gym_admin'], section: 'gym' },
  { label: 'Memberships', path: '/dashboard/memberships', icon: CreditCard, roles: ['gym_admin'], section: 'gym' },
  { label: 'Payments', path: '/dashboard/payments', icon: Receipt, roles: ['gym_admin'], section: 'gym' },
  { label: 'Inquiries', path: '/dashboard/inquiries', icon: MessageSquare, roles: ['gym_admin'], section: 'gym' },
  { label: 'AI Plans', path: '/dashboard/ai-plans', icon: Brain, roles: ['gym_admin', 'trainer', 'member'], section: 'plans' },
  { label: 'Workout Plans', path: '/dashboard/workouts', icon: Activity, roles: ['member'], section: 'member' },
  { label: 'Meal Plans', path: '/dashboard/meals', icon: Apple, roles: ['member'], section: 'member' },
  { label: 'Fitness Tracker', path: '/dashboard/fitness', icon: Activity, roles: ['member'], section: 'member' },
  { label: 'Health & Wellness', path: '/dashboard/health', icon: HeartPulse, roles: ['member'], section: 'member' },
  { label: 'My Trainer', path: '/dashboard/my-trainer', icon: UserCheck, roles: ['member'], section: 'member' },
  { label: 'Profile', path: '/dashboard/profile', icon: UserCircle, roles: ['master_admin', 'gym_admin', 'trainer', 'member'], section: 'account' },
  { label: 'Settings', path: '/dashboard/settings', icon: Settings, roles: ['master_admin', 'gym_admin'], section: 'account' },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedMenus, setExpandedMenus] = useState<Set<string>>(() => {
    const saved = sessionStorage.getItem('gympoint-expanded-menus');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });
  const sidebarScrollRef = useRef<HTMLDivElement | null>(null);

  // Persist expanded menus state
  useEffect(() => {
    sessionStorage.setItem('gympoint-expanded-menus', JSON.stringify(Array.from(expandedMenus)));
  }, [expandedMenus]);

  const persistSidebarScroll = () => {
    const el = sidebarScrollRef.current;
    if (!el) return;
    sessionStorage.setItem('gympoint-sidebar-scroll', String(el.scrollTop));
  };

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
    return allNavItems.filter(item => user && item.roles.includes(user.role)) as NavItem[];
  };

  const navItems = getNavigation();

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
  const searchResults = searchQuery.trim()
    ? flattenedItems.filter(
        item =>
          item.path &&
          (item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.path.toLowerCase().includes(searchQuery.toLowerCase())),
      )
    : [];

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
    if (item.path && location.pathname === item.path) return true;
    if (item.children) {
      return item.children.some(child => isItemActive(child));
    }
    return false;
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const NavItemComponent = ({ item, isNested = false }: { item: NavItem; isNested?: boolean }) => {
    const active = isItemActive(item);
    const hasChildren = item.children && item.children.length > 0;
    const menuOpen = isMenuOpen(item.label);

    if (hasChildren) {
      return (
        <div key={item.label}>
          <button
            onClick={() => toggleMenu(item.label)}
            className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 min-h-[44px] touch-manipulation ${
              active
                ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                : 'text-sidebar-foreground hover:bg-sidebar-accent'
            }`}
          >
            <item.icon className="w-5 h-5 shrink-0" />
            {!collapsed && (
              <>
                <span className="flex-1 text-left truncate">{item.label}</span>
                <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
              </>
            )}
          </button>
          {!collapsed && menuOpen && (
            <div className="ml-2 mt-1 space-y-1 border-l-2 border-sidebar-accent/40 pl-3">
              {item.children!.map(child => (
                <NavItemComponent key={child.label} item={child} isNested={true} />
              ))}
            </div>
          )}
        </div>
      );
    }

    if (item.path) {
      return (
        <Link
          key={item.path}
          to={item.path}
          onClick={() => {
            persistSidebarScroll();
            setMobileOpen(false);
          }}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 min-h-[44px] touch-manipulation ${
            active
              ? 'bg-sidebar-primary text-sidebar-primary-foreground'
              : 'text-sidebar-foreground hover:bg-sidebar-accent'
          }`}
        >
          <item.icon className={`w-5 h-5 shrink-0 ${isNested ? 'ml-2' : ''}`} />
          {!collapsed && <span className="truncate">{item.label}</span>}
        </Link>
      );
    }

    return null;
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex items-center justify-between gap-2 px-4 h-16 border-b border-sidebar-border">
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <img src={gymPointLogo} alt="GymPoint" className="w-8 h-8 rounded-lg object-contain shrink-0" />
          {!collapsed && <span className="font-display text-lg font-bold text-sidebar-foreground">GymPoint</span>}
        </Link>
        <button onClick={() => setMobileOpen(false)} className="md:hidden text-sidebar-foreground/60 hover:text-sidebar-foreground">
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav
        ref={sidebarScrollRef}
        className="flex-1 py-4 px-2 space-y-0.5 overflow-y-auto overflow-x-hidden min-h-0 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: 'none' }}
      >
        {navItems.map(item => (
          <NavItemComponent key={item.label} item={item} />
        ))}
      </nav>

      <div className="p-3 border-t border-sidebar-border space-y-2">
        {!collapsed && user && (
          <div className="px-3 py-2 rounded-lg bg-sidebar-accent/50">
            <p className="text-sm font-semibold text-sidebar-foreground truncate">{user.name}</p>
            <p className="text-xs text-sidebar-foreground/60 capitalize">{user.role.replace('_', ' ')}</p>
          </div>
        )}
        <button
          onClick={() => setLogoutOpen(true)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-sidebar-foreground hover:bg-sidebar-accent w-full transition-colors"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-background">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex fixed top-0 left-0 z-40 h-[100dvh] flex-col bg-sidebar border-r border-sidebar-border transition-[width] duration-300 ease-out ${collapsed ? 'w-16' : 'w-64'}`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="w-72 max-w-[85vw] h-[100dvh] max-h-[100dvh] bg-sidebar border-r border-sidebar-border shadow-xl flex flex-col overflow-hidden">
            <SidebarContent />
          </div>
          <div className="flex-1 min-w-0 bg-foreground/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-hidden />
        </div>
      )}

      {/* Main Content */}
      <div
        className={`flex flex-col h-[100dvh] min-h-[100dvh] w-full transition-[margin,width] duration-300 ease-out ${collapsed ? 'md:ml-16 md:w-[calc(100%-4rem)]' : 'md:ml-64 md:w-[calc(100%-16rem)]'}`}
      >
        <header className="border-b border-border bg-card shrink-0 min-w-0 overflow-hidden">
          <div className="h-14 sm:h-14 md:h-16 flex items-center justify-between gap-2 px-3 sm:px-4 md:px-6 min-w-0">
            <div className="flex items-center gap-1 sm:gap-2 min-w-0 flex-1">
              <Button variant="ghost" size="icon" className="shrink-0 md:hidden h-9 w-9" onClick={() => setMobileOpen(true)} aria-label="Open menu">
                <Menu className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" className="hidden md:flex shrink-0 h-9 w-9" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
                <ChevronLeft className={`w-5 h-5 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
              </Button>
              <h1 className="font-display text-sm sm:text-base md:text-lg font-semibold text-foreground truncate">
                {navItems.find((n) => n.path === location.pathname)?.label || 'Dashboard'}
              </h1>
            </div>
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-full shrink-0"
                onClick={() => setSearchOpen(true)}
                title="Search pages"
                aria-label="Search dashboard pages"
              >
                <Search className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full relative shrink-0" asChild>
                <Link to="/dashboard/notifications" title="Notifications">
                  <Bell className="w-4 h-4" />
                  <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-primary" aria-hidden />
                </Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-1.5 sm:gap-2 rounded-full pl-1 pr-1.5 sm:pr-2 h-9 min-w-0">
                    <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-sm font-bold shrink-0">
                      {user?.name?.charAt(0) || 'U'}
                    </div>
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
                    <div className="flex flex-col min-w-0">
                      <span className="font-medium truncate">{user?.name}</span>
                      <span className="text-xs text-muted-foreground font-normal truncate">{user?.email}</span>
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
        <main className="flex-1 min-h-0 min-w-0 w-full max-w-full p-3 sm:p-4 md:p-6 overflow-y-auto overflow-x-hidden">{children}</main>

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

        <Dialog
          open={searchOpen}
          onOpenChange={(open) => {
            setSearchOpen(open);
            if (!open) setSearchQuery('');
          }}
        >
          <DialogContent className="sm:max-w-md p-0 gap-0 overflow-hidden">
            <DialogHeader className="p-4 pb-0">
              <DialogTitle className="sr-only">Search dashboard</DialogTitle>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search pages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-10"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setSearchOpen(false);
                  }}
                />
              </div>
            </DialogHeader>
            <div className="max-h-[60vh] overflow-y-auto border-t border-border px-2 py-2">
              {searchResults.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No matching pages</p>
              ) : (
                <ul className="space-y-0.5">
                  {searchResults.map((item) => (
                    <li key={item.path}>
                      <Link
                        to={item.path!}
                        onClick={() => setSearchOpen(false)}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                          location.pathname === item.path
                            ? 'bg-primary/10 text-primary'
                            : 'text-foreground hover:bg-muted'
                        }`}
                      >
                        <item.icon className="w-4 h-4 shrink-0 text-muted-foreground" />
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
