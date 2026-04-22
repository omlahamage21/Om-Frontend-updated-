import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiBaseUrl } from '@/config/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, Shield, Users, Dumbbell, Activity, Mail, Lock, ArrowRight, Loader2, Check, Building2, Brain, MapPin } from 'lucide-react';
import gymPointLogo from '@/assets/gympoint-logo.png';
import { useAuth } from '@/contexts/AuthContext';
import { authService, homeService, type HomeOverviewResponse } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

// Role descriptions for informational display
const roleDescriptions = [
  {
    label: 'Master Admin',
    description: 'Platform owner — manage all gyms & subscriptions',
    icon: Shield,
    gradient: 'from-purple-500 to-indigo-500',
    features: ['Manage all gyms', 'View platform analytics', 'System settings'],
  },
  {
    label: 'Gym Admin',
    description: 'Gym owner — members, trainers & payments',
    icon: Users,
    gradient: 'from-blue-500 to-emerald-400',
    features: ['Manage members', 'Track payments', 'Staff management'],
  },
  {
    label: 'Trainer',
    description: 'Trainer view — assigned members & plans',
    icon: Dumbbell,
    gradient: 'from-amber-500 to-orange-400',
    features: ['View assigned members', 'Create AI plans', 'Track progress'],
  },
  {
    label: 'Member',
    description: 'Member view — workouts, meals & tracker',
    icon: Activity,
    gradient: 'from-cyan-500 to-blue-500',
    features: ['Fitness tracker', 'Workout plans', 'Nutrition guidance'],
  },
];

function formatCompactNumber(value: number) {
  return new Intl.NumberFormat('en-IN', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(Math.max(0, value || 0));
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [overview, setOverview] = useState<HomeOverviewResponse | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [emailStatus, setEmailStatus] = useState<'idle' | 'checking' | 'registered' | 'not-registered'>('idle');
  const emailCheckRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    let mounted = true;

    const loadOverview = async () => {
      try {
        const res = await homeService.getPublicOverview();
        if (mounted) setOverview(res.data);
      } catch {
        if (mounted) setOverview(null);
      } finally {
        if (mounted) setOverviewLoading(false);
      }
    };

    loadOverview();

    return () => {
      mounted = false;
    };
  }, []);

  const checkLoginEmail = useCallback(async (value: string) => {
    const trimmed = value.trim().toLowerCase();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailStatus('idle');
      return;
    }

    setEmailStatus('checking');
    try {
      const { data } = await authService.checkEmail(trimmed);
      setEmailStatus(data.available ? 'not-registered' : 'registered');
    } catch {
      setEmailStatus('idle');
    }
  }, []);

  useEffect(() => {
    if (emailCheckRef.current) clearTimeout(emailCheckRef.current);

    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailStatus('idle');
      return;
    }

    emailCheckRef.current = setTimeout(() => {
      void checkLoginEmail(trimmed);
    }, 500);

    return () => {
      if (emailCheckRef.current) clearTimeout(emailCheckRef.current);
    };
  }, [email, checkLoginEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim() || !password) {
      toast.error('Missing fields', { description: 'Please enter your email and password.' });
      return;
    }

    setLoading(true);
    try {
      const res = await authService.login({ email: email.trim().toLowerCase(), password });
      const token = res.data.token ?? res.data.access_token;
      const user = res.data.user;

      if (!token || !user) {
        throw new Error('Invalid response from server');
      }

      login(token, user);
      toast.success('Welcome back!', { 
        description: `Logged in as ${user.name}`,
        icon: <Check className="w-4 h-4" />
      });
      
      // Redirect based on onboarding status
      if (!user.onboarding_completed) {
        navigate('/onboarding');
      } else {
        navigate('/dashboard');
      }
    } catch (err: unknown) {
      const errorMsg = getApiErrorMessage(err, 'Invalid credentials. Please check your email and password.');
      toast.error('Sign in failed', { description: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen lg:h-screen flex overflow-hidden">
      {/* Left branding */}
      <div className="hidden lg:flex lg:w-[45%] h-full gradient-hero items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80" alt="Gym interior" className="absolute inset-0 w-full h-full object-cover opacity-15 mix-blend-luminosity" />
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-[100px] floating" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-secondary/15 rounded-full blur-[120px] floating-delayed" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-primary/60" style={{ animation: 'orbit 12s linear infinite' }} />
        </div>
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} className="relative z-10 w-full max-w-sm px-10 text-center">
          <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.3, stiffness: 200 }} className="mb-7 flex items-center justify-center">
            <img src={gymPointLogo} alt="GymPoint" className="w-24 h-24 object-contain drop-shadow-2xl" />
          </motion.div>
          <h2 className="font-display text-4xl font-bold text-white mb-3">Welcome back</h2>
          <p className="text-white text-sm leading-relaxed max-w-sm">
            Access your gym dashboard with a concise view of platform activity and account status.
          </p>

          <div className="mt-8 grid grid-cols-4 gap-3">
            {[
              { icon: Building2, label: 'Gyms onboarded', value: overviewLoading ? '—' : formatCompactNumber(overview?.stats.gyms_onboarded ?? 0) },
              { icon: Users, label: 'Active members', value: overviewLoading ? '—' : formatCompactNumber(overview?.stats.active_members ?? 0) },
              { icon: Brain, label: 'AI plans generated', value: overviewLoading ? '—' : formatCompactNumber(overview?.stats.ai_plans_generated ?? 0) },
              { icon: MapPin, label: 'Cities covered', value: overviewLoading ? '—' : formatCompactNumber(overview?.coverage.cities_count ?? 0) },
            ].map((item, index) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 + index * 0.08 }}
                className="flex items-center justify-center gap-2 rounded-2xl bg-white/8 px-3 py-3 backdrop-blur-sm"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-primary shrink-0">
                  <item.icon className="w-4.5 h-4.5" />
                </div>
                <div className="text-white text-lg sm:text-xl font-semibold leading-none">{item.value}</div>
              </motion.div>
            ))}
          </div>

          <div className="mt-7 flex items-center gap-3 text-xs text-white">
            <span className="inline-flex items-center gap-2">
              <Check className="w-4 h-4 text-primary" /> Live overview
            </span>
            <span className="h-1 w-1 rounded-full bg-white/30" />
            <span className="inline-flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" /> Secure access
            </span>
          </div>
        </motion.div>
      </div>

      {/* Right form */}
      <div className="flex-1 h-full flex items-start sm:items-center justify-center p-4 sm:p-8 bg-background overflow-y-auto">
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
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="you@example.com" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  disabled={loading}
                  required 
                  className="bg-card pl-10" 
                  autoComplete="email"
                />
              </div>
              <p className={`text-xs font-medium ${emailStatus === 'registered' ? 'text-emerald-600' : emailStatus === 'not-registered' ? 'text-amber-600' : 'text-muted-foreground'}`}>
                {emailStatus === 'checking' && 'Checking email...'}
                {emailStatus === 'registered' && 'Email is registered and ready for sign in.'}
                {emailStatus === 'not-registered' && 'Email is not registered. Create an account first.'}
                {emailStatus === 'idle' && ' '}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link to="/forgot-password" className="text-xs text-primary hover:underline font-medium">Forgot password?</Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  id="password" 
                  type={showPw ? 'text' : 'password'} 
                  placeholder="••••••••" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  disabled={loading}
                  required 
                  className="bg-card pl-10 pr-10"
                  autoComplete="current-password"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPw(!showPw)} 
                  disabled={loading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full gradient-primary border-0 text-primary-foreground text-base h-12 shadow-lg hover:shadow-neon transition-all duration-300" 
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Sign In <ArrowRight className="w-4 h-4" />
                </span>
              )}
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



          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="mt-8 space-y-2 text-center">
            <p className="text-sm text-muted-foreground">Don't have an account? <Link to="/register" className="text-primary font-medium hover:underline">Create one</Link></p>
            <p className="text-sm text-muted-foreground"><Link to="/" className="text-primary font-medium hover:underline">← Back to Home</Link></p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
