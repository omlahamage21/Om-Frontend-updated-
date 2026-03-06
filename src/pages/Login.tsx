import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiBaseUrl } from '@/config/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, Shield, User, Mail, Lock, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import gymPointLogo from '@/assets/gympoint-logo.png';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const SEED_PASSWORD = 'GymPoint@123';

const demoAccounts = [
  { label: 'Master Admin', description: 'Platform owner — manage all gyms & subscriptions', icon: Shield, gradient: 'from-purple-500 to-indigo-500', email: 'master@gympoint.com', password: SEED_PASSWORD },
  { label: 'Gym Admin', description: 'Gym owner — members, trainers & payments', icon: Shield, gradient: 'from-primary to-emerald-400', email: 'admin@gympoint.com', password: SEED_PASSWORD },
  { label: 'Trainer', description: 'Trainer view — assigned members & plans', icon: User, gradient: 'from-amber-500 to-orange-400', email: 'trainer@gympoint.com', password: SEED_PASSWORD },
  { label: 'Member', description: 'Member view — workouts, meals & tracker', icon: User, gradient: 'from-cyan-500 to-blue-500', email: 'member@gympoint.com', password: SEED_PASSWORD },
];

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hoveredDemo, setHoveredDemo] = useState<string | null>(null);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authService.login({ email, password });
      const token = res.data.token ?? res.data.access_token;
      const user = res.data.user;
      if (!token || !user) throw new Error('Invalid response from server');
      login(token, user);
      toast.success('Welcome back!', { description: 'Successfully signed in.' });
      navigate('/dashboard');
    } catch (err: unknown) {
      toast.error('Sign in failed', { description: getApiErrorMessage(err, 'Sign in failed. Check your credentials.') });
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demo: (typeof demoAccounts)[0]) => {
    setLoading(true);
    try {
      const res = await authService.login({ email: demo.email, password: demo.password });
      const token = res.data.token ?? res.data.access_token;
      const user = res.data.user;
      if (!token || !user) throw new Error('Invalid response');
      login(token, user);
      toast.success(`Welcome, ${user.name}!`, { description: `Logged in as ${demo.label}`, icon: <Sparkles className="w-4 h-4" /> });
      navigate('/dashboard');
    } catch (err: unknown) {
      toast.error('Demo login failed', { description: getApiErrorMessage(err, 'Backend not available. Start the API and run npm run seed in the backend folder.') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex overflow-hidden">
      {/* Left branding */}
      <div className="hidden lg:flex lg:w-[45%] gradient-hero items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80" alt="Gym interior" className="absolute inset-0 w-full h-full object-cover opacity-15 mix-blend-luminosity" />
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-[100px] floating" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-secondary/15 rounded-full blur-[120px] floating-delayed" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-primary/60" style={{ animation: 'orbit 12s linear infinite' }} />
        </div>
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} className="relative z-10 text-center p-12">
          <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.3, stiffness: 200 }} className="w-24 h-24 rounded-3xl gradient-primary flex items-center justify-center mx-auto mb-8 shadow-neon">
            <img src={gymPointLogo} alt="GymPoint" className="w-14 h-14 object-contain" />
          </motion.div>
          <h2 className="font-display text-5xl font-bold text-white mb-4">Welcome Back</h2>
          <p className="text-white/50 text-lg max-w-md">Access your gym dashboard, manage members, and leverage AI-powered health plans.</p>
          <div className="mt-12 grid grid-cols-3 gap-4">
            {[{ val: '500+', label: 'Gyms' }, { val: '50K+', label: 'Members' }, { val: '99.9%', label: 'Uptime' }].map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.1 }} className="glass-dark rounded-xl p-4 border border-white/5">
                <div className="text-primary text-2xl font-bold font-display">{s.val}</div>
                <div className="text-white/40 text-xs">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-start sm:items-center justify-center p-4 sm:p-8 bg-background overflow-y-auto">
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-md py-6 sm:py-0">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-foreground mb-8 lg:hidden">
            <img src={gymPointLogo} alt="GymPoint" className="w-9 h-9 rounded-lg object-contain" />
            GymPoint
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-2">Sign In</h1>
            <p className="text-muted-foreground mb-8">Enter your credentials to access your account</p>
          </motion.div>

          <motion.form onSubmit={handleSubmit} className="space-y-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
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
                <Link to="/forgot-password" className="text-xs text-primary hover:underline font-medium">Forgot password?</Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input id="password" type={showPw ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required className="bg-card pl-10 pr-10" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full gradient-primary border-0 text-primary-foreground text-base h-12 shadow-lg hover:shadow-neon transition-all duration-300" disabled={loading}>
              {loading ? <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />Signing in...</span> : <span className="flex items-center gap-2">Sign In <ArrowRight className="w-4 h-4" /></span>}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-3 text-muted-foreground font-medium">or</span></div>
            </div>
            <Button
              type="button"
              variant="outline"
              className="w-full h-12 border-border bg-card hover:bg-muted/50"
              onClick={() => { window.location.href = `${getApiBaseUrl()}/auth/google`; }}
              disabled={loading}
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </Button>
          </motion.form>

          {/* Demo accounts */}
          <motion.div className="mt-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-3 text-muted-foreground font-medium">Quick Demo Access</span></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {demoAccounts.map((demo, i) => (
                <motion.button key={demo.label} type="button" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.08 }} onMouseEnter={() => setHoveredDemo(demo.label)} onMouseLeave={() => setHoveredDemo(null)} onClick={() => handleDemoLogin(demo)} disabled={loading} className="relative flex flex-col items-center gap-2 p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:shadow-lg transition-all duration-300 text-center group overflow-hidden">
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
                      <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-xs text-primary font-medium">Login →</motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="mt-8 space-y-2 text-center">
            <p className="text-sm text-muted-foreground">Don't have an account? <Link to="/register" className="text-primary font-medium hover:underline">Create one</Link></p>
            <p className="text-sm text-muted-foreground"><Link to="/" className="text-primary font-medium hover:underline">← Back to Home</Link></p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
