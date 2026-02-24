import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dumbbell, Eye, EyeOff, Shield, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/services/endpoints';
import { useToast } from '@/hooks/use-toast';

const demoAccounts = [
  {
    label: 'Master Admin',
    description: 'Platform owner — manage all gyms, subscriptions, global settings',
    icon: Shield,
    email: 'master@fitgenius.com',
    password: 'master123',
    user: { id: 1, name: 'Master Admin', email: 'master@fitgenius.com', role: 'master_admin' as const, gym_id: undefined },
  },
  {
    label: 'Gym Admin',
    description: 'Gym owner — members, trainers, payments, AI plans, settings',
    icon: Shield,
    email: 'admin@fitgenius.com',
    password: 'admin123',
    user: { id: 2, name: 'FitZone Admin', email: 'admin@fitgenius.com', role: 'gym_admin' as const, gym_id: 1 },
  },
  {
    label: 'Trainer',
    description: 'Trainer view — assigned members, workout plans, AI tools',
    icon: User,
    email: 'trainer@fitgenius.com',
    password: 'trainer123',
    user: { id: 3, name: 'Rajesh Kumar', email: 'trainer@fitgenius.com', role: 'trainer' as const, gym_id: 1 },
  },
  {
    label: 'Member',
    description: 'Member view — workouts, meals, fitness tracker, health, trainer',
    icon: User,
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
  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authService.login({ email, password });
      login(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err: any) {
      // Demo mode: allow login with any credentials
      const demoUser = {
        id: 1,
        name: 'Demo Admin',
        email,
        role: 'gym_admin' as const,
        gym_id: 1,
      };
      login('demo_token', demoUser);
      toast({ title: 'Demo Mode', description: 'Logged in with demo credentials. Connect your FastAPI backend for real authentication.' });
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (demo: typeof demoAccounts[0]) => {
    login('demo_token', demo.user);
    toast({ title: `${demo.label}`, description: `Logged in as ${demo.user.name} (${demo.user.role})` });
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex overflow-hidden">
      {/* Left side - branding */}
      <div className="hidden lg:flex lg:w-1/2 gradient-hero items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80"
            alt="Gym interior"
            className="absolute inset-0 w-full h-full object-cover opacity-15 mix-blend-luminosity"
          />
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-[100px] floating" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-secondary/15 rounded-full blur-[120px] floating-delayed" />
        </div>
        <div className="relative z-10 text-center p-12">
          <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-8 shadow-neon">
            <Dumbbell className="w-10 h-10 text-primary-foreground" />
          </div>
          <h2 className="font-display text-4xl font-bold text-primary-foreground mb-4">Welcome Back</h2>
          <p className="text-primary-foreground/60 text-lg max-w-md">
            Access your gym dashboard, manage members, and leverage AI-powered health plans.
          </p>
        </div>
      </div>

      {/* Right side - form */}
      <div className="flex-1 flex items-start sm:items-center justify-center p-4 sm:p-8 bg-background overflow-y-auto">
        <div className="w-full max-w-md py-6 sm:py-0">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-foreground mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-primary-foreground" />
            </div>
            FitGenius
          </Link>

          <h1 className="font-display text-3xl font-bold text-foreground mb-2">Sign In</h1>
          <p className="text-muted-foreground mb-8">Enter your credentials to access your account</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="bg-card" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input id="password" type={showPw ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required className="bg-card pr-10" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full gradient-primary border-0 text-primary-foreground" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          {/* Demo Login Buttons */}
          <div className="mt-8">
            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-3 text-muted-foreground font-medium">Quick Demo Access</span>
              </div>
            </div>
            <div className="space-y-3">
              {demoAccounts.map((demo) => (
                <button
                  key={demo.label}
                  onClick={() => handleDemoLogin(demo)}
                  className="w-full flex items-center gap-3 p-3 sm:p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:shadow-card transition-all duration-300 text-left group"
                >
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg gradient-primary flex items-center justify-center shrink-0 group-hover:shadow-neon transition-shadow duration-300">
                    <demo.icon className="w-4 h-4 sm:w-5 sm:h-5 text-primary-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display text-sm font-semibold text-foreground">{demo.label}</div>
                    <div className="text-xs text-muted-foreground truncate">{demo.description}</div>
                  </div>
                  <div className="text-xs text-primary font-medium shrink-0">Login →</div>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary font-medium hover:underline">Create one</Link>
          </p>
          <p className="text-center text-sm text-muted-foreground mt-2">
            <Link to="/" className="text-primary font-medium hover:underline">← Back to Home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
