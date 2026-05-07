import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/services/endpoints';
import { toast } from 'sonner';
import { Loader2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    console.log('[AuthCallback] Processing callback...');
    console.log('[AuthCallback] Current URL hash:', window.location.hash);
    
    const hash = window.location.hash;
    const params = parseHashParams(hash);

    console.log('[AuthCallback] Parsed params:', Object.keys(params));

    const error = params.error;
    if (error) {
      setStatus('error');
      const messages: Record<string, string> = {
        not_configured: 'Google sign-in is not configured on the server.',
        missing_code: 'Google did not return a code. Please try again.',
        invalid_state: 'Invalid state. Please try again.',
        no_email: 'Your Google account did not provide an email.',
        email_exists: 'An account already exists with this email. Please sign in with your password.',
        server_error: 'Something went wrong on the server. Please try again.',
      };
      const message = messages[error] || 'OAuth authentication failed. Please try again.';
      setErrorMessage(message);
      console.error('[AuthCallback] OAuth error:', error, message);
      toast.error('Sign-in failed', {
        description: message,
      });
      return;
    }

    const token = params.token;
    const onboardingRequiredFromHash = params.onboarding_required === 'true';

    if (!token) {
      setStatus('error');
      const message = 'No authentication token received. Please try again.';
      setErrorMessage(message);
      console.error('[AuthCallback] No token received');
      toast.error('No token received.');
      return;
    }

    console.log('[AuthCallback] Token received, storing and fetching profile...');
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    authService
      .getProfile()
      .then((res) => {
        const user = res.data;
        if (!user) throw new Error('No user data returned');
        console.log('[AuthCallback] Profile loaded successfully:', user.email);
        login(token, user);
        setStatus('done');
        const onboardingRequired = onboardingRequiredFromHash || user.onboarding_completed === false;
        if (onboardingRequired) {
          toast.success('Welcome!', { description: 'Complete your profile to continue.' });
          navigate('/onboarding', { replace: true });
        } else {
          toast.success('Welcome back!', { description: 'Successfully signed in with Google.' });
          navigate('/dashboard', { replace: true });
        }
      })
      .catch((err) => {
        setStatus('error');
        const message = 'Could not load your profile. Please try again.';
        setErrorMessage(message);
        localStorage.removeItem(AUTH_TOKEN_KEY);
        console.error('[AuthCallback] Profile load failed:', err);
        toast.error('Could not load profile.');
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
          <div className="max-w-md mx-auto">
            <div className="mb-4 flex justify-center">
              <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-destructive" />
              </div>
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-2">Authentication Failed</h2>
            <p className="text-muted-foreground mb-6">{errorMessage}</p>
            <Button onClick={() => navigate('/login', { replace: true })}>
              Back to Login
            </Button>
          </div>
        )}
        {status === 'done' && (
          <>
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Redirecting…</p>
          </>
        )}
      </div>
    </div>
  );
}
