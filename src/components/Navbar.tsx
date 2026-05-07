import { Link, useLocation, useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import { Menu, X, ChevronDown, LayoutDashboard, UserCircle, Settings, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import gymPointLogo from '@/assets/gympoint-logo.png';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const navLinks = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Pricing', path: '/pricing' },
  { label: 'Blog', path: '/blog' },
  { label: 'Inquiry', path: '/inquiry' },
  { label: 'Contact', path: '/contact' },
];

const Navbar = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>((props, ref) => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <nav
      ref={ref}
      className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-border/50 shadow-sm"
    >
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold group">
          <img src={gymPointLogo} alt="GymPoint Logo" className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg object-contain" />
          <span className="text-foreground">
            Gym<span className="text-gradient">Point</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`text-sm font-medium transition-colors relative group ${
                location.pathname === link.path
                  ? 'text-primary'
                  : 'text-foreground/70 hover:text-primary'
              }`}
            >
              {link.label}
              <span
                className={`absolute -bottom-1 left-0 h-0.5 bg-primary transition-all duration-300 ${
                  location.pathname === link.path ? 'w-full' : 'w-0 group-hover:w-full'
                }`}
              />
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2 rounded-full px-2 h-9 border border-border/60 bg-muted/30 hover:bg-muted"
                  >
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarImage src={user?.profile_image_url ?? undefined} alt={user?.name ?? 'User'} />
                      <AvatarFallback className="gradient-primary text-primary-foreground text-[11px] font-bold">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col leading-tight text-left max-w-[140px] min-w-0">
                      <span className="text-xs font-semibold text-foreground truncate">{user?.name || 'Account'}</span>
                      <span className="text-[10px] text-muted-foreground capitalize truncate">{user?.role?.replace('_', ' ')}</span>
                    </div>
                    <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col min-w-0">
                      <span className="font-medium truncate">{user?.name}</span>
                      <span className="text-xs text-muted-foreground font-normal truncate">{user?.email}</span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                    <LayoutDashboard className="w-4 h-4 mr-2" /> Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/dashboard/profile')}>
                    <UserCircle className="w-4 h-4 mr-2" /> Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/dashboard/settings')}>
                    <Settings className="w-4 h-4 mr-2" /> Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() => {
                      logout();
                      navigate('/login');
                    }}
                  >
                    <LogOut className="w-4 h-4 mr-2" /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                asChild
                className="text-foreground hover:text-primary"
              >
                <Link to="/login">Log In</Link>
              </Button>
              <Button asChild className="gradient-primary border-0 text-primary-foreground shadow-lg hover:shadow-neon transition-shadow duration-300">
                <Link to="/register">Get Started</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden text-foreground"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu - slides from right */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden fixed inset-0 top-16 bg-foreground/30 z-40"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="md:hidden fixed top-16 right-0 bottom-0 w-72 bg-background border-l border-border shadow-elevated z-50 flex flex-col"
            >
              <div className="flex-1 px-6 py-6 space-y-1">
                {navLinks.map((link, i) => (
                  <motion.div
                    key={link.path}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link
                      to={link.path}
                      onClick={() => setOpen(false)}
                      className={`block py-3 px-3 rounded-lg text-sm font-medium transition-colors ${
                        location.pathname === link.path
                          ? 'bg-primary/10 text-primary'
                          : 'text-foreground hover:bg-muted hover:text-primary'
                      }`}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </div>
              <div className="px-6 pb-8 flex flex-col gap-2">
                {isAuthenticated ? (
                  <>
                    <div className="rounded-xl border border-border bg-muted/20 p-4 flex items-center gap-3">
                      <Avatar className="h-10 w-10 shrink-0">
                        <AvatarImage src={user?.profile_image_url ?? undefined} alt={user?.name ?? 'User'} />
                        <AvatarFallback className="gradient-primary text-primary-foreground font-bold">
                          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="font-semibold text-foreground truncate">{user?.name}</div>
                        <div className="text-xs text-muted-foreground capitalize truncate">{user?.role?.replace('_', ' ')}</div>
                      </div>
                    </div>
                    <Button
                      className="w-full gradient-primary border-0 text-primary-foreground"
                      onClick={() => {
                        setOpen(false);
                        navigate('/dashboard');
                      }}
                    >
                      Open Dashboard
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        setOpen(false);
                        navigate('/dashboard/profile');
                      }}
                    >
                      Profile
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        setOpen(false);
                        navigate('/dashboard/settings');
                      }}
                    >
                      Settings
                    </Button>
                    <Button
                      variant="destructive"
                      className="w-full"
                      onClick={() => {
                        setOpen(false);
                        logout();
                        navigate('/login');
                      }}
                    >
                      Log out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="outline" asChild className="w-full">
                      <Link to="/login" onClick={() => setOpen(false)}>Log In</Link>
                    </Button>
                    <Button asChild className="w-full gradient-primary border-0 text-primary-foreground">
                      <Link to="/register" onClick={() => setOpen(false)}>Get Started</Link>
                    </Button>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
});
Navbar.displayName = 'Navbar';
export default Navbar;
