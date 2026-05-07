import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { salesService, type PricingPlan } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';

function planInterestFromPlan(p: PricingPlan): string {
  const n = (p.name || '').toLowerCase();
  if (n.includes('enterprise') || n.includes('elite') || n.includes('chain')) return 'enterprise';
  if (n.includes('growth') || n.includes('plus') || n.includes('pro')) return 'pro';
  if (n.includes('starter') || n.includes('studio')) return 'starter';
  return 'unsure';
}

type Props = {
  plan: PricingPlan | null;
  gymName?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmitted?: () => void;
};

export function EnterpriseEnrollmentDialog({ plan, gymName, open, onOpenChange, onSubmitted }: Props) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [phone, setPhone] = useState('');
  const [preferredDatetime, setPreferredDatetime] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!plan || !open) return;
    setPhone(typeof user?.phone === 'string' ? user.phone : '');
    setPreferredDatetime('');
    setMessage(
      `Continue enrollment for "${plan.name}" (${plan.price_display}). Submitted from gym dashboard billing.`
    );
  }, [plan?.id, open, user?.phone]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan || !user?.email) {
      toast({ title: 'Sign in required', description: 'Please sign in again to continue.', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      await salesService.meetingRequest({
        name: (user.name || '').trim() || 'Gym admin',
        email: String(user.email).trim().toLowerCase(),
        phone: phone.trim() || null,
        gym_name: gymName?.trim() || null,
        plan_interest: planInterestFromPlan(plan),
        preferred_datetime: preferredDatetime.trim() || null,
        message: message.trim() || null,
      });
      toast({
        title: 'Enrollment request sent',
        description: 'Our team will reach out shortly to finalize your plan and billing.',
      });
      onSubmitted?.();
      onOpenChange(false);
    } catch (err) {
      toast({ title: 'Could not submit request', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Continue — {plan?.name ?? 'custom plan'}</DialogTitle>
          <DialogDescription>
            For Enterprise and for gyms that have outgrown Starter / Growth limits, our team finalizes pricing and features. Submit once — we will follow up to enable billing and higher capacity.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="ee-phone">Phone (optional)</Label>
            <Input
              id="ee-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="For faster callback"
              autoComplete="tel"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="ee-when">Preferred call time (optional)</Label>
            <Input
              id="ee-when"
              type="datetime-local"
              value={preferredDatetime}
              onChange={(e) => setPreferredDatetime(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="ee-msg">Notes</Label>
            <Textarea
              id="ee-msg"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="resize-none"
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending…
                </>
              ) : (
                'Submit & continue'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
