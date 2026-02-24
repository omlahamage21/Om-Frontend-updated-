import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dumbbell, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

// Gyms added by Master Admin (in real app, fetched from API)
const registeredGyms = [
  { id: 1, name: 'FitZone Mumbai' },
  { id: 2, name: 'PowerHouse Delhi' },
  { id: 3, name: 'Iron Gym Pune' },
  { id: 4, name: 'Flex Fitness Bangalore' },
  { id: 5, name: 'Alpha Gym Hyderabad' },
  { id: 6, name: 'Titan Fitness Chennai' },
  { id: 7, name: 'Beast Mode Jaipur' },
  { id: 8, name: 'CrossFit Ahmedabad' },
  { id: 9, name: 'MuscleMania Kolkata' },
  { id: 10, name: 'FitLife Lucknow' },
];

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'gym_admin', gym_name: '', gym_id: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const gymId = form.role === 'gym_admin' ? undefined : Number(form.gym_id) || 1;
      const demoUser = { id: 1, name: form.name, email: form.email, role: form.role as any, gym_id: gymId };
      login('demo_token', demoUser);
      toast({ title: 'Demo Mode', description: 'Registered with demo credentials. Connect your FastAPI backend for real registration.' });
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const showGymDropdown = form.role === 'trainer' || form.role === 'member';

  return (
    <div className="min-h-screen flex overflow-hidden">
      <div className="hidden lg:flex lg:w-1/2 gradient-hero items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 right-10 w-72 h-72 bg-primary/30 rounded-full blur-[100px]" />
          <div className="absolute bottom-20 left-20 w-96 h-96 bg-secondary/20 rounded-full blur-[120px]" />
        </div>
        <div className="relative z-10 text-center p-12">
          <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-8">
            <Dumbbell className="w-10 h-10 text-primary-foreground" />
          </div>
          <h2 className="font-display text-4xl font-bold text-primary-foreground mb-4">Get Started</h2>
          <p className="text-primary-foreground/70 text-lg max-w-md">
            Register your gym and start managing members with AI-powered health plans today.
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-start sm:items-center justify-center p-4 sm:p-8 bg-background overflow-y-auto">
        <div className="w-full max-w-md py-6 sm:py-0">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-foreground mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-primary-foreground" />
            </div>
            FitGenius
          </Link>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-2">Create Account</h1>
          <p className="text-muted-foreground mb-6 sm:mb-8">Start your 14-day free trial</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input placeholder="John Doe" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="bg-card" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="bg-card" />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <div className="relative">
                <Input type={showPw ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required className="bg-card pr-10" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v, gym_id: '' })}>
                <SelectTrigger className="bg-card"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="gym_admin">Gym Owner</SelectItem>
                  <SelectItem value="trainer">Trainer</SelectItem>
                  <SelectItem value="member">Member</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {form.role === 'gym_admin' && (
              <div className="space-y-2">
                <Label>Gym Name</Label>
                <Input placeholder="My Fitness Gym" value={form.gym_name} onChange={(e) => setForm({ ...form, gym_name: e.target.value })} className="bg-card" />
              </div>
            )}
            {showGymDropdown && (
              <div className="space-y-2">
                <Label>Select Your Gym</Label>
                <Select value={form.gym_id} onValueChange={(v) => setForm({ ...form, gym_id: v })}>
                  <SelectTrigger className="bg-card">
                    <SelectValue placeholder="Choose a gym..." />
                  </SelectTrigger>
                  <SelectContent>
                    {registeredGyms.map((gym) => (
                      <SelectItem key={gym.id} value={String(gym.id)}>
                        {gym.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">Select the gym you're associated with</p>
              </div>
            )}
            <Button type="submit" className="w-full gradient-primary border-0 text-primary-foreground" disabled={loading}>
              {loading ? 'Creating...' : 'Create Account'}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
