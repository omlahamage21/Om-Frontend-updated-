import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dumbbell, Eye, EyeOff, Shield, User, Mail, Lock, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/services/endpoints';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const demoAccounts = [
  {
    label: 'Master Admin',
    description: 'Platform owner — manage all gyms & subscriptions',
    icon: Shield,
    gradient: 'from-purple-500 to-indigo-500',
    email: 'master@fitgenius.com',
    password: 'master123',
    user: { id: 1, name: 'Master Admin', email: 'master@fitgenius.com', role: 'master_admin' as const, gym_id: undefined },
  },
  {
    label: 'Gym Admin',
    description: 'Gym owner — members, trainers & payments',
    icon: Shield,
    gradient: 'from-primary to-emerald-400',
    email: 'admin@fitgenius.com',
    password: 'admin123',
    user: { id: 2, name: 'FitZone Admin', email: 'admin@fitgenius.com', role: 'gym_admin' as const, gym_id: 1 },
  },
  {
    label: 'Trainer',
    description: 'Trainer view — assigned members & plans',
    icon: User,
    gradient: 'from-amber-500 to-orange-400',
    email: 'trainer@fitgenius.com',
    password: 'trainer123',
    user: { id: 3, name: 'Rajesh Kumar', email: 'trainer@fitgenius.com', role: 'trainer' as const, gym_id: 1 },
  },
  {
    label: 'Member',
    description: 'Member view — workouts, meals & tracker',
    icon: User,
    gradient: 'from-cyan-500 to-blue-500',
    email: 'member@fitgenius.com',
    password: 'member123',
    user: { id: 4, name: 'Rahul Sharma', email: 'member@fitgenius.com', role: 'member' as const, gym_id: 1 },
  },
];

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hoveredDemo, setHoveredDemo] = useState<string | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authService.login({ email, password });
      login(res.data.token, res.data.user);
      toast.success('Welcome back!', { description: 'Successfully signed in.' });
      navigate('/dashboard');
    } catch {
      const demoUser = { id: 1, name: 'Demo Admin', email, role: 'gym_admin' as const, gym_id: 1 };
      login('demo_token', demoUser);
      toast.info('Demo Mode', { description: 'Connect your backend for real authentication.' });
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (demo: (typeof demoAccounts)[0]) => {
    login('demo_token', demo.user);
    toast.success(`Welcome, ${demo.user.name}!`, {
      description: `Logged in as ${demo.label}`,
      icon: <Sparkles className="w-4 h-4" />,
    });
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex overflow-hidden">
      {/* Left branding */}
      <div className="hidden lg:flex lg:w-[45%] gradient-hero items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80"
            alt="Gym interior"
            className="absolute inset-0 w-full h-full object-cover opacity-15 mix-blend-luminosity"
          />
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-[100px] floating" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-secondary/15 rounded-full blur-[120px] floating-delayed" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-primary/60" style={{ animation: 'orbit 12s linear infinite' }} />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 text-center p-12"
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', delay: 0.3, stiffness: 200 }}
            className="w-24 h-24 rounded-3xl gradient-primary flex items-center justify-center mx-auto mb-8 shadow-neon"
          >
            <Dumbbell className="w-12 h-12 text-primary-foreground" />
          </motion.div>
          <h2 className="font-display text-5xl font-bold text-white mb-4">Welcome Back</h2>
          <p className="text-white/50 text-lg max-w-md">
            Access your gym dashboard, manage members, and leverage AI-powered health plans.
          </p>

          {/* Floating stats */}
          <div className="mt-12 grid grid-cols-3 gap-4">
            {[
              { val: '500+', label: 'Gyms' },
              { val: '50K+', label: 'Members' },
              { val: '99.9%', label: 'Uptime' },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                className="glass-dark rounded-xl p-4 border border-white/5"
              >
                <div className="text-primary text-2xl font-bold font-display">{s.val}</div>
                <div className="text-white/40 text-xs">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-start sm:items-center justify-center p-4 sm:p-8 bg-background overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md py-6 sm:py-0"
        >
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-foreground mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-primary-foreground" />
            </div>
            FitGenius
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-2">Sign In</h1>
            <p className="text-muted-foreground mb-8">Enter your credentials to access your account</p>
          </motion.div>

          <motion.form
            onSubmit={handleSubmit}
            className="space-y-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="bg-card pl-10" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link to="/forgot-password" className="text-xs text-primary hover:underline font-medium">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-card pl-10 pr-10"
                />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full gradient-primary border-0 text-primary-foreground text-base h-12 shadow-lg hover:shadow-neon transition-all duration-300" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />Signing in...</span>
              ) : (
                <span className="flex items-center gap-2">Sign In <ArrowRight className="w-4 h-4" /></span>
              )}
            </Button>
          </motion.form>

          {/* Demo accounts */}
          <motion.div
            className="mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-3 text-muted-foreground font-medium">Quick Demo Access</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {demoAccounts.map((demo, i) => (
                <motion.button
                  key={demo.label}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.08 }}
                  onMouseEnter={() => setHoveredDemo(demo.label)}
                  onMouseLeave={() => setHoveredDemo(null)}
                  onClick={() => handleDemoLogin(demo)}
                  className="relative flex flex-col items-center gap-2 p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:shadow-lg transition-all duration-300 text-center group overflow-hidden"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${demo.gradient} opacity-0 group-hover:opacity-[0.06] transition-opacity duration-500`} />
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${demo.gradient} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                    <demo.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-semibold text-foreground">{demo.label}</div>
                    <div className="text-[10px] text-muted-foreground leading-tight mt-0.5">{demo.description}</div>
                  </div>
                  <AnimatePresence>
                    {hoveredDemo === demo.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-xs text-primary font-medium"
                      >
                        Login →
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-8 space-y-2 text-center"
          >
            <p className="text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary font-medium hover:underline">Create one</Link>
            </p>
            <p className="text-sm text-muted-foreground">
              <Link to="/" className="text-primary font-medium hover:underline">← Back to Home</Link>
            </p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
