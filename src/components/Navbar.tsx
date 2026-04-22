import { Link, useLocation, useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import gymPointLogo from '@/assets/gympoint-logo.png';
import { useAuth } from '@/contexts/AuthContext';

const navLinks = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Pricing', path: '/pricing' },
  { label: 'Blog', path: '/blog' },
  { label: 'Contact', path: '/contact' },
];

const Navbar = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>((props, ref) => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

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
              <Button
                variant="ghost"
                onClick={() => navigate('/dashboard')}
                className="text-foreground hover:text-primary"
              >
                Dashboard
              </Button>
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-muted border border-border text-xs">
                <div className="w-6 h-6 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-[11px] font-bold">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="font-medium text-foreground">{user?.name || 'Profile'}</span>
                  <span className="text-[10px] text-muted-foreground capitalize">{user?.role?.replace('_', ' ')}</span>
                </div>
              </div>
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
                  <Button
                    className="w-full gradient-primary border-0 text-primary-foreground"
                    onClick={() => {
                      setOpen(false);
                      navigate('/dashboard');
                    }}
                  >
                    Open Dashboard
                  </Button>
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
