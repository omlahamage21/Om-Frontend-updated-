import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowRight, LogOut } from 'lucide-react';
import { formatDateShort, isInPaidRenewalWindow, type BillingState } from '@/lib/billing';
import type { PricingPlan } from '@/services/endpoints';
import GymAdminPlanTierCards from '@/components/billing/GymAdminPlanTierCards';
import type { BillingMode } from '@/lib/checkoutPricing';

type BillingComputed = {
  state: BillingState;
  subscriptionExpiry: Date | null;
  trialExpiresAt: Date | null;
  graceExpiresAt: Date | null;
  daysLeft: number | null;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  billing: BillingComputed;
  plans: PricingPlan[];
  loading: boolean;
  cycle: BillingMode;
  onCycleChange: (c: BillingMode) => void;
  onCheckout: (plan: PricingPlan, cycle: BillingMode) => void;
  onEnterprise: (plan: PricingPlan) => void;
  onGoBillingPage: () => void;
  onRemindLater: () => void;
  onLogout: () => void;
};

function dialogTitle(b: BillingComputed): string {
  if (b.state === 'expired') return 'Subscription required';
  if (isInPaidRenewalWindow(b)) return 'Renewal window';
  if (b.state === 'trial') return 'Your trial is active';
  if (b.state === 'grace') return 'Grace period';
  return 'Choose your plan';
}

function dialogDescription(b: BillingComputed): string {
  if (b.state === 'expired') {
    return 'Subscribe to restore full access to members, trainers, and gym operations.';
  }
  if (isInPaidRenewalWindow(b)) {
    return `Your plan renews in ${b.daysLeft ?? 0} day(s) (${formatDateShort(b.subscriptionExpiry)}). Renew early to avoid any interruption.`;
  }
  if (b.state === 'trial') {
    return `Trial ends ${formatDateShort(b.trialExpiresAt)}. Pick a plan below — you will not be charged until you complete checkout.`;
  }
  if (b.state === 'grace') {
    return `Grace ends ${formatDateShort(b.graceExpiresAt)}. Choose a plan to stay on GymPoint without interruption.`;
  }
  return 'Compare tiers and switch billing cycle with the toggle. Prices update instantly.';
}

export default function GymAdminChoosePlanDialog({
  open,
  onOpenChange,
  billing,
  plans,
  loading,
  cycle,
  onCycleChange,
  onCheckout,
  onEnterprise,
  onGoBillingPage,
  onRemindLater,
  onLogout,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl w-[calc(100vw-1.5rem)] sm:w-full max-h-[min(92vh,900px)] overflow-y-auto border-border/80 bg-background/95 backdrop-blur-sm">
        <DialogHeader className="space-y-2 text-left">
          <DialogTitle className="text-xl sm:text-2xl font-display tracking-tight">{dialogTitle(billing)}</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed max-w-2xl">{dialogDescription(billing)}</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-border/60 bg-muted/20 p-3 sm:p-4">
          <div>
            <div className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium">Status</div>
            <div className="mt-1 text-sm font-semibold text-foreground capitalize">{billing.state}</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium">Access window</div>
            <div className="mt-1 text-sm font-semibold text-foreground tabular-nums">
              {billing.daysLeft == null ? '—' : `${billing.daysLeft} day(s)`}
            </div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium">Paid through</div>
            <div className="mt-1 text-sm font-semibold text-foreground">{formatDateShort(billing.subscriptionExpiry)}</div>
          </div>
        </div>

        <div className="space-y-1">
          <h4 className="text-sm font-semibold text-foreground">Plans & pricing</h4>
          <p className="text-xs text-muted-foreground">Three subscription tiers. Enterprise-style tiers use “Request quote”.</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" />
            Loading catalog…
          </div>
        ) : plans.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No published plans yet. Open Billing from the sidebar later, or contact support.
          </div>
        ) : (
          <GymAdminPlanTierCards
            plans={plans}
            cycle={cycle}
            onCycleChange={onCycleChange}
            onPayOnline={(p) => onCheckout(p, cycle)}
            onRequestCustom={onEnterprise}
          />
        )}

        <DialogFooter className="flex-col-reverse sm:flex-row gap-2 sm:justify-end sm:items-center pt-2 border-t border-border/60">
          <Button variant="outline" className="w-full sm:w-auto" onClick={onGoBillingPage}>
            Open billing <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          {billing.state !== 'expired' ? (
            <Button variant="ghost" className="w-full sm:w-auto text-muted-foreground" onClick={onRemindLater}>
              Remind me later
            </Button>
          ) : (
            <Button variant="destructive" className="w-full sm:w-auto" onClick={onLogout}>
              <LogOut className="w-4 h-4 mr-2" /> Log out
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
