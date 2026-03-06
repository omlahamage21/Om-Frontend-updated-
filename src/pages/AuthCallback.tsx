import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/services/endpoints';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const AUTH_TOKEN_KEY = 'auth_token';

function parseHashParams(hash: string): Record<string, string> {
  const params: Record<string, string> = {};
  if (!hash || !hash.startsWith('#')) return params;
  const query = hash.slice(1);
  query.split('&').forEach((pair) => {
    const [key, value] = pair.split('=').map(decodeURIComponent);
    if (key && value) params[key] = value;
  });
  return params;
}

export default function AuthCallback() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [status, setStatus] = useState<'loading' | 'done' | 'error'>('loading');

  useEffect(() => {
    const hash = window.location.hash;
    const params = parseHashParams(hash);

    const error = params.error;
    if (error) {
      setStatus('error');
      const messages: Record<string, string> = {
        not_configured: 'Google sign-in is not configured on the server.',
        missing_code: 'Google did not return a code. Please try again.',
        invalid_state: 'Invalid state. Please try again.',
        no_email: 'Your Google account did not provide an email.',
        email_exists: 'An account already exists with this email. Please sign in with your password.',
        server_error: 'Something went wrong. Please try again.',
      };
      toast.error('Sign-in failed', {
        description: messages[error] || 'Please try again.',
      });
      navigate('/login', { replace: true });
      return;
    }

    const token = params.token;
    const onboardingRequired = params.onboarding_required === 'true';

    if (!token) {
      setStatus('error');
      toast.error('No token received.');
      navigate('/login', { replace: true });
      return;
    }

    localStorage.setItem(AUTH_TOKEN_KEY, token);
    authService
      .getProfile()
      .then((res) => {
        const user = res.data;
        if (!user) throw new Error('No user');
        login(token, user);
        setStatus('done');
        if (onboardingRequired) {
          toast.success('Welcome!', { description: 'Complete your profile to continue.' });
          navigate('/onboarding', { replace: true });
        } else {
          toast.success('Welcome back!', { description: 'Successfully signed in with Google.' });
          navigate('/dashboard', { replace: true });
        }
      })
      .catch(() => {
        setStatus('error');
        localStorage.removeItem(AUTH_TOKEN_KEY);
        toast.error('Could not load profile.');
        navigate('/login', { replace: true });
      });
  }, [login, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        {status === 'loading' && (
          <>
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Completing sign-in…</p>
          </>
        )}
        {status === 'error' && (
          <p className="text-muted-foreground">Redirecting to login…</p>
        )}
      </div>
    </div>
  );
}
