import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authExtraService } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { toast } from 'sonner';
import { ShieldCheck, ArrowLeft, Loader2, Mail, Lock } from 'lucide-react';

const RESEND_COOLDOWN_SECONDS = 60;

function formatCountdown(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const emailFromUrl = searchParams.get('email')?.trim() || '';

  const [email, setEmail] = useState(emailFromUrl);
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [emailLocked, setEmailLocked] = useState(Boolean(emailFromUrl));
  const [resendCooldown, setResendCooldown] = useState(emailFromUrl ? RESEND_COOLDOWN_SECONDS : 0);

  useEffect(() => {
    if (emailFromUrl) {
      setEmail(emailFromUrl);
      setEmailLocked(true);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
    }
  }, [emailFromUrl]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => {
      setResendCooldown((prev) => {
        const next = prev - 1;
        return next < 0 ? 0 : next;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email?.trim()) return;
    if (!emailLocked) {
      handleSendOrResendCode();
      return;
    }
    if (!code.trim()) return;
    setSubmitting(true);
    try {
      await authExtraService.verifyEmail({ email: email.trim(), code: code.trim() });
      toast.success('Email verified', {
        description: 'You can now sign in with your credentials.',
      });
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error('Verification failed', {
        description: getApiErrorMessage(err, 'Invalid or expired code.'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendOrResendCode = useCallback(async () => {
    const targetEmail = email?.trim();
    if (!targetEmail) {
      toast.error('Enter your email address');
      return;
    }
    setResending(true);
    try {
      await authExtraService.resendVerification({ email: targetEmail });
      toast.success('Code sent', {
        description: 'Check your inbox for the 6-digit verification code.',
      });
      if (!emailLocked) {
        setEmail(targetEmail);
        setEmailLocked(true);
      }
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err: unknown) {
      const msg = getApiErrorMessage(err, 'Could not send code.');
      const retryAfter = (err as { response?: { data?: { retry_after_seconds?: number } } })?.response?.data?.retry_after_seconds;
      if (retryAfter !== undefined && retryAfter > 0) {
        setResendCooldown(retryAfter);
      }
      toast.error('Could not send code', { description: msg });
    } finally {
      setResending(false);
    }
  }, [email, emailLocked]);

  const canResend = resendCooldown <= 0 && !resending;
  const showSendCodeFirst = !emailLocked && !emailFromUrl;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-card p-6 md:p-8">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-primary mb-4 transition-colors"
        >
          <ArrowLeft className="w-3 h-3" />
          Back to Sign In
        </Link>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">
              Verify your email
            </h1>
            <p className="text-xs md:text-sm text-muted-foreground mt-0.5">
              {emailLocked
                ? 'Enter the 6-digit code we sent to your email.'
                : 'Enter your email to receive a verification code.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-foreground">
              {emailLocked ? <Lock className="w-3.5 h-3.5 text-muted-foreground" /> : <Mail className="w-3.5 h-3.5 text-muted-foreground" />}
              Email address
            </Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => !emailLocked && setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              readOnly={emailLocked}
              disabled={emailLocked}
              className={`bg-muted/50 ${emailLocked ? 'cursor-not-allowed opacity-90' : ''}`}
              autoComplete="email"
            />
            {emailLocked && (
              <p className="text-xs text-muted-foreground">
                This email is locked. Use the code sent to this address or resend below.
              </p>
            )}
          </div>

          {emailLocked && (
            <>
              <div className="space-y-2">
                <Label htmlFor="verify-code">Verification code</Label>
                <Input
                  id="verify-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  className="bg-card tracking-[0.4em] text-center text-lg font-semibold"
                  autoComplete="one-time-code"
                  autoFocus
                />
                <p className="text-xs text-muted-foreground">
                  Code is valid for 10 minutes. Check spam if you don&apos;t see it.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <Button
                  type="submit"
                  className="w-full gradient-primary border-0 text-primary-foreground"
                  disabled={submitting || code.length !== 6}
                >
                  {submitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Verifying…
                    </span>
                  ) : (
                    'Verify email'
                  )}
                </Button>

                <div className="relative flex items-center gap-2 text-center">
                  <span className="flex-1 border-t border-border" />
                  <span className="text-xs text-muted-foreground">Didn&apos;t get the code?</span>
                  <span className="flex-1 border-t border-border" />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={!canResend}
                  onClick={handleSendOrResendCode}
                >
                  {resending ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending…
                    </span>
                  ) : resendCooldown > 0 ? (
                    `Resend code in ${formatCountdown(resendCooldown)}`
                  ) : (
                    'Resend verification code'
                  )}
                </Button>
              </div>
            </>
          )}
        </form>

        {showSendCodeFirst && (
          <div className="mt-4 space-y-3">
            <Button
              type="button"
              onClick={handleSendOrResendCode}
              className="w-full gradient-primary border-0 text-primary-foreground"
              disabled={resending || !email?.trim()}
            >
              {resending ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending code…
                </span>
              ) : (
                'Send verification code'
              )}
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              We&apos;ll send a 6-digit code to this email. You won&apos;t be able to change it until you verify.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
