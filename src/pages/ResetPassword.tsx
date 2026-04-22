import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authExtraService } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { toast } from 'sonner';
import { ArrowLeft, Loader2 } from 'lucide-react';
import gymPointLogo from '@/assets/gympoint-logo.png';

function useQuery() {
  const { search } = useLocation();
  return new URLSearchParams(search);
}

export default function ResetPassword() {
  const query = useQuery();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const initial = query.get('email') || '';
    if (initial) setEmail(initial.trim().toLowerCase());
  }, [query]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !code || !password) return;
    if (password !== confirm) {
      toast.error('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      await authExtraService.resetPassword({ email, code, new_password: password });
      toast.success('Password updated', {
        description: 'You can now sign in with your new password.',
      });
      navigate('/login');
    } catch (err) {
      toast.error('Reset failed', {
        description: getApiErrorMessage(err, 'Invalid or expired reset code.'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-card p-6 md:p-8">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-primary mb-4"
        >
          <ArrowLeft className="w-3 h-3" />
          Back to Sign In
        </Link>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-background border border-border shadow-card flex items-center justify-center overflow-hidden">
            <img src={gymPointLogo} alt="GymPoint" className="w-7 h-7 object-contain" />
          </div>
          <div>
            <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">
              Set a new password
            </h1>
            <p className="text-xs md:text-sm text-muted-foreground">
              Enter the 6-digit reset code from your email and choose a new password.
            </p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value.trim().toLowerCase())}
              placeholder="you@example.com"
              required
              className="bg-card"
              readOnly
            />
            <p className="text-xs text-muted-foreground">This email is linked from your reset request.</p>
          </div>
          <div className="space-y-2">
            <Label>Reset code</Label>
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
              placeholder="Enter 6-digit code"
              inputMode="numeric"
              maxLength={6}
              required
              className="bg-card tracking-[0.4em] text-center"
            />
          </div>
          <div className="space-y-2">
            <Label>New password</Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              required
              minLength={6}
              className="bg-card"
            />
          </div>
          <div className="space-y-2">
            <Label>Confirm password</Label>
            <Input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter new password"
              required
              minLength={6}
              className="bg-card"
            />
          </div>
          <Button
            type="submit"
            className="w-full gradient-primary border-0 text-primary-foreground"
            disabled={submitting}
          >
            {submitting ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Updating…
              </span>
            ) : (
              'Update Password'
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}

