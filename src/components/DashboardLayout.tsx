import { ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard, Users, CreditCard, Receipt, MessageSquare,
  Brain, Settings, LogOut, Menu, ChevronLeft, Building2,
  UserCheck, Apple, Activity, HeartPulse, GraduationCap, Crown, Camera, X,
  UserCog, BarChart3, Headphones, FileText, Bell, IndianRupee,
  Search, User, ChevronDown,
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
import gymPointLogo from '@/assets/gympoint-logo.png';

const allNavItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['master_admin', 'gym_admin', 'trainer', 'member'] },
  { label: 'Gyms', path: '/dashboard/gyms', icon: Building2, roles: ['master_admin'] },
  { label: 'Subscriptions', path: '/dashboard/subscriptions', icon: Crown, roles: ['master_admin'] },
  { label: 'Platform Users', path: '/dashboard/users', icon: UserCog, roles: ['master_admin'] },
  { label: 'Reports', path: '/dashboard/reports', icon: BarChart3, roles: ['master_admin'] },
  { label: 'Plans & Pricing', path: '/dashboard/plans', icon: IndianRupee, roles: ['master_admin'] },
  { label: 'Support Tickets', path: '/dashboard/support-tickets', icon: Headphones, roles: ['master_admin'] },
  { label: 'Audit Log', path: '/dashboard/audit-log', icon: FileText, roles: ['master_admin'] },
  { label: 'Notifications', path: '/dashboard/notifications', icon: Bell, roles: ['master_admin'] },
  { label: 'Members', path: '/dashboard/members', icon: Users, roles: ['master_admin', 'gym_admin', 'trainer'] },
  { label: 'Trainers', path: '/dashboard/trainers', icon: GraduationCap, roles: ['gym_admin'] },
  { label: 'Memberships', path: '/dashboard/memberships', icon: CreditCard, roles: ['gym_admin'] },
  { label: 'Payments', path: '/dashboard/payments', icon: Receipt, roles: ['gym_admin'] },
  { label: 'Inquiries', path: '/dashboard/inquiries', icon: MessageSquare, roles: ['gym_admin'] },
  { label: 'AI Plans', path: '/dashboard/ai-plans', icon: Brain, roles: ['gym_admin', 'trainer', 'member'] },
  { label: 'Workout Plans', path: '/dashboard/workouts', icon: Activity, roles: ['member'] },
  { label: 'Meal Plans', path: '/dashboard/meals', icon: Apple, roles: ['member'] },
  { label: 'Meal Scanner', path: '/dashboard/meal-scanner', icon: Camera, roles: ['member'] },
  { label: 'Fitness Tracker', path: '/dashboard/fitness', icon: Activity, roles: ['member'] },
  { label: 'Health & Wellness', path: '/dashboard/health', icon: HeartPulse, roles: ['member'] },
  { label: 'My Trainer', path: '/dashboard/my-trainer', icon: UserCheck, roles: ['member'] },
  { label: 'Profile', path: '/dashboard/profile', icon: User, roles: ['master_admin', 'gym_admin', 'trainer', 'member'] },
  { label: 'Settings', path: '/dashboard/settings', icon: Settings, roles: ['master_admin', 'gym_admin'] },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const navItems = allNavItems.filter((item) => user && item.roles.includes(user.role));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleLabel: Record<string, string> = {
    master_admin: 'Master Admin',
    gym_admin: 'Gym Admin',
    trainer: 'Trainer',
    member: 'Member',
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 px-4 h-16 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <img src={gymPointLogo} alt="GymPoint" className="w-8 h-8 rounded-lg object-contain shrink-0" />
          {!collapsed && <span className="font-display text-lg font-bold text-sidebar-foreground">GymPoint</span>}
        </div>
        {/* Close button for mobile */}
        <button onClick={() => setMobileOpen(false)} className="md:hidden text-sidebar-foreground/60 hover:text-sidebar-foreground">
          <X className="w-5 h-5" />
        </button>
      </div>

      {!collapsed && user && (
        <div className="px-4 py-3 border-b border-sidebar-border">
          <span className="text-[10px] uppercase tracking-wider font-bold text-sidebar-primary">
            {roleLabel[user.role] || user.role}
          </span>
        </div>
      )}

      <nav className="flex-1 py-3 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent'
              }`}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-sidebar-border">
        {!collapsed && user && (
          <div className="px-3 py-2 mb-2">
            <p className="text-sm font-medium text-sidebar-foreground truncate">{user.name}</p>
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
    <div className="min-h-screen flex bg-background">
      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}>
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="w-64 max-w-[80vw] bg-sidebar shadow-elevated">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-foreground/30" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-border bg-card">
          <div className="h-14 md:h-16 flex items-center justify-between px-3 md:px-6">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileOpen(true)}>
                <Menu className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" className="hidden md:flex" onClick={() => setCollapsed(!collapsed)}>
                <ChevronLeft className={`w-5 h-5 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
              </Button>
              <h1 className="font-display text-base md:text-lg font-semibold text-foreground truncate">
                {navItems.find((n) => n.path === location.pathname)?.label || 'Dashboard'}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="rounded-full" asChild>
                <Link to="/dashboard" title="Search (dashboard)">
                  <Search className="w-4 h-4" />
                </Link>
              </Button>
              <Button variant="ghost" size="icon" className="rounded-full relative" asChild>
                <Link to="/dashboard/notifications" title="Notifications">
                  <Bell className="w-4 h-4" />
                  <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-primary" aria-hidden />
                </Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2 rounded-full pl-1 pr-2 h-9">
                    <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-sm font-bold shrink-0">
                      {user?.name?.charAt(0) || 'U'}
                    </div>
                    {user && (
                      <div className="hidden md:flex flex-col items-start text-xs text-left">
                        <span className="font-medium text-foreground leading-tight">{user.name}</span>
                        <span className="text-muted-foreground capitalize text-[11px] leading-tight">{user.role.replace('_', ' ')}</span>
                      </div>
                    )}
                    <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col">
                      <span className="font-medium">{user?.name}</span>
                      <span className="text-xs text-muted-foreground font-normal">{user?.email}</span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard/profile" className="flex items-center gap-2 cursor-pointer">
                      <User className="w-4 h-4" /> Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard/settings" className="flex items-center gap-2 cursor-pointer">
                      <Settings className="w-4 h-4" /> Settings
                    </Link>
                  </DropdownMenuItem>
                  {user?.role === 'master_admin' && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link to="/dashboard/notifications" className="flex items-center gap-2 cursor-pointer">
                          <Bell className="w-4 h-4" /> Notifications
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive cursor-pointer"
                    onClick={() => setLogoutOpen(true)}
                  >
                    <LogOut className="w-4 h-4 mr-2" /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          {user?.role === 'master_admin' && navItems.length > 0 && (
            <div className="px-3 md:px-6 pb-2 flex flex-wrap gap-1.5 overflow-x-auto">
              {navItems.slice(0, 12).map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    location.pathname === item.path
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted/80 text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <item.icon className="w-3 h-3 shrink-0" />
                  {item.label}
                </Link>
              ))}
              {navItems.length > 12 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-muted-foreground">+{navItems.length - 12} more in sidebar</span>
              )}
            </div>
          )}
        </header>
        <main className="flex-1 p-3 md:p-6 overflow-y-auto">{children}</main>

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
      </div>
    </div>
  );
}
