import { ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard, Users, CreditCard, Receipt, MessageSquare,
  Brain, Settings, LogOut, Dumbbell, Menu, ChevronLeft, Building2,
  UserCheck, Apple, Activity, HeartPulse, GraduationCap, Crown, Camera,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const allNavItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['master_admin', 'gym_admin', 'trainer', 'member'] },
  // Master Admin
  { label: 'Gyms', path: '/dashboard/gyms', icon: Building2, roles: ['master_admin'] },
  { label: 'Subscriptions', path: '/dashboard/subscriptions', icon: Crown, roles: ['master_admin'] },
  // Gym Admin
  { label: 'Members', path: '/dashboard/members', icon: Users, roles: ['master_admin', 'gym_admin', 'trainer'] },
  { label: 'Trainers', path: '/dashboard/trainers', icon: GraduationCap, roles: ['gym_admin'] },
  { label: 'Memberships', path: '/dashboard/memberships', icon: CreditCard, roles: ['gym_admin'] },
  { label: 'Payments', path: '/dashboard/payments', icon: Receipt, roles: ['gym_admin'] },
  { label: 'Inquiries', path: '/dashboard/inquiries', icon: MessageSquare, roles: ['gym_admin'] },
  { label: 'AI Plans', path: '/dashboard/ai-plans', icon: Brain, roles: ['gym_admin', 'trainer', 'member'] },
  // Member
  { label: 'Workout Plans', path: '/dashboard/workouts', icon: Dumbbell, roles: ['member'] },
  { label: 'Meal Plans', path: '/dashboard/meals', icon: Apple, roles: ['member'] },
  { label: 'Meal Scanner', path: '/dashboard/meal-scanner', icon: Camera, roles: ['member'] },
  { label: 'Fitness Tracker', path: '/dashboard/fitness', icon: Activity, roles: ['member'] },
  { label: 'Health & Wellness', path: '/dashboard/health', icon: HeartPulse, roles: ['member'] },
  { label: 'My Trainer', path: '/dashboard/my-trainer', icon: UserCheck, roles: ['member'] },
  // Settings
  { label: 'Settings', path: '/dashboard/settings', icon: Settings, roles: ['master_admin', 'gym_admin'] },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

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
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 h-16 border-b border-sidebar-border">
        <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shrink-0">
          <Dumbbell className="w-4 h-4 text-primary-foreground" />
        </div>
        {!collapsed && <span className="font-display text-lg font-bold text-sidebar-foreground">GymPoint</span>}
      </div>

      {/* Role badge */}
      {!collapsed && user && (
        <div className="px-4 py-3 border-b border-sidebar-border">
          <span className="text-[10px] uppercase tracking-wider font-bold text-sidebar-primary">
            {roleLabel[user.role] || user.role}
          </span>
        </div>
      )}

      {/* Nav */}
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

      {/* User + Logout */}
      <div className="p-3 border-t border-sidebar-border">
        {!collapsed && user && (
          <div className="px-3 py-2 mb-2">
            <p className="text-sm font-medium text-sidebar-foreground truncate">{user.name}</p>
            <p className="text-xs text-sidebar-foreground/60 capitalize">{user.role.replace('_', ' ')}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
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
          <div className="w-60 bg-sidebar shadow-elevated">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-foreground/30" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border bg-card flex items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileOpen(true)}>
              <Menu className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="hidden md:flex" onClick={() => setCollapsed(!collapsed)}>
              <ChevronLeft className={`w-5 h-5 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
            </Button>
            <h1 className="font-display text-lg font-semibold text-foreground">
              {navItems.find((n) => n.path === location.pathname)?.label || 'Dashboard'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
              {user?.name?.charAt(0) || 'U'}
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
