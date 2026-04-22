import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Mail, CheckCircle2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { authExtraService, authService } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import gymPointLogo from '@/assets/gympoint-logo.png';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [emailStatus, setEmailStatus] = useState<'idle' | 'checking' | 'registered' | 'not-registered'>('idle');
  const emailCheckRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const checkForgotEmail = useCallback(async (value: string) => {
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
      void checkForgotEmail(trimmed);
    }, 500);

    return () => {
      if (emailCheckRef.current) clearTimeout(emailCheckRef.current);
    };
  }, [email, checkForgotEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) return;

    if (emailStatus !== 'registered') {
      toast.error('Enter a registered email address', {
        description: 'Use an email that already has a GymPoint account.',
      });
      return;
    }

    setLoading(true);
    try {
      await authExtraService.forgotPassword({ email: normalizedEmail });
      setSent(true);
      toast.success('Reset code sent', {
        description: `If an account exists for ${normalizedEmail}, we have emailed a 6-digit reset code.`,
      });
    } catch (err) {
      toast.error('Request failed', {
        description: getApiErrorMessage(err, 'Please try again in a moment.'),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex overflow-hidden">
      <div className="hidden lg:flex lg:w-1/2 gradient-hero items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=1200&q=80" alt="Gym" className="absolute inset-0 w-full h-full object-cover opacity-10 mix-blend-luminosity" />
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-[100px] floating" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-secondary/15 rounded-full blur-[120px] floating-delayed" />
        </div>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="relative z-10 text-center p-12">
          <div className="mx-auto mb-8 flex items-center justify-center">
            <img src={gymPointLogo} alt="GymPoint" className="w-24 h-24 object-contain drop-shadow-2xl" />
          </div>
          <h2 className="font-display text-4xl font-bold text-white mb-4">Reset Password</h2>
          <p className="text-white/60 text-lg max-w-md">Don't worry, it happens to the best of us. We'll get you back on track.</p>
        </motion.div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 bg-background overflow-y-auto">
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-md">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-foreground mb-8 lg:hidden">
            <img src={gymPointLogo} alt="GymPoint" className="w-10 h-10 object-contain" />
            GymPoint
          </Link>

          <AnimatePresence mode="wait">
            {!sent ? (
              <motion.div key="form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <Link to="/login" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6">
                  <ArrowLeft className="w-4 h-4" /> Back to Sign In
                </Link>
                <h1 className="font-display text-3xl font-bold text-foreground mb-2">Forgot Password?</h1>
                <p className="text-muted-foreground mb-8">
                  Enter your email and we'll send you a 6-digit code to reset your password.
                </p>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="bg-card pl-10" />
                    </div>
                      <p className={`text-xs font-medium ${emailStatus === 'registered' ? 'text-emerald-600' : emailStatus === 'not-registered' ? 'text-amber-600' : 'text-muted-foreground'}`}>
                        {emailStatus === 'checking' && 'Checking email...'}
                        {emailStatus === 'registered' && 'Email is registered. You can request a reset code.'}
                        {emailStatus === 'not-registered' && 'Email is not registered in the system.'}
                        {emailStatus === 'idle' && ' '}
                      </p>
                  </div>
                <Button type="submit" className="w-full gradient-primary border-0 text-primary-foreground" disabled={loading || emailStatus === 'checking' || emailStatus === 'not-registered'}>
                  {loading ? <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />Sending...</span> : 'Send Reset Code'}
                  </Button>
                </form>
              </motion.div>
            ) : (
              <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }} className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-primary" />
                </motion.div>
                <h2 className="font-display text-2xl font-bold text-foreground mb-3">Check Your Email</h2>
                <p className="text-muted-foreground mb-2">
                  We've sent a password reset code to:
                </p>
                <p className="text-foreground font-semibold mb-8">{email}</p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button variant="outline" asChild>
                    <Link to="/login">Back to Sign In</Link>
                  </Button>
                  <Button asChild>
                    <Link to={`/reset-password?email=${encodeURIComponent(email)}`}>Enter Reset Code</Link>
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
