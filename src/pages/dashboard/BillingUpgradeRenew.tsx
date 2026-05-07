import { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { EnterpriseEnrollmentDialog } from '@/components/EnterpriseEnrollmentDialog';
import GymAdminPlanTierCards from '@/components/billing/GymAdminPlanTierCards';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { fetchSubscriptionPlans } from '@/lib/subscriptionPlans';
import { gymService, type Gym, type PricingPlan } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import { computeBillingState, formatDateShort, isInPaidRenewalWindow, RENEWAL_REMINDER_DAYS } from '@/lib/billing';
import type { BillingMode } from '@/lib/checkoutPricing';
import { isPlanPayableOnline } from '@/lib/checkoutPricing';
import { Loader2, ArrowLeft } from 'lucide-react';

export default function BillingUpgradeRenew() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [gym, setGym] = useState<Gym | null>(null);
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [cycle, setCycle] = useState<BillingMode>('monthly');
  const [enterprisePlan, setEnterprisePlan] = useState<PricingPlan | null>(null);

  const billing = useMemo(() => computeBillingState(gym), [gym]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [gymRes, list] = await Promise.all([gymService.me(), fetchSubscriptionPlans()]);
      setGym(gymRes.data);
      setPlans(list);
    } catch (e) {
      toast({ title: 'Could not load billing', description: getApiErrorMessage(e), variant: 'destructive' });
      setGym(null);
      setPlans([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const goCheckout = (p: PricingPlan, c: BillingMode) => {
    if (!isPlanPayableOnline(p)) {
      setEnterprisePlan(p);
      return;
    }
    navigate(`/dashboard/billing/checkout?planId=${encodeURIComponent(p.id)}&cycle=${c}`);
  };

  return (
    <DashboardLayout>
      <div className="w-full max-w-6xl mx-auto min-w-0 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Button variant="ghost" size="sm" className="mb-2 -ml-2 text-muted-foreground" asChild>
              <Link to="/dashboard/billing">
                <ArrowLeft className="w-4 h-4 mr-2" /> Billing
              </Link>
            </Button>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">Upgrade / renew</h2>
            <p className="text-muted-foreground text-sm mt-1 max-w-2xl">
              Compare tiers, switch monthly or yearly billing, and continue to secure Razorpay checkout. Your new term
              starts after a successful payment.
            </p>
          </div>
        </div>

        <Card className="shadow-card border-border/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Your access</CardTitle>
            <CardDescription>
              Status <span className="font-medium text-foreground capitalize">{billing.state}</span>
              {billing.subscriptionExpiry ? (
                <>
                  {' '}
                  · Paid through <span className="font-medium text-foreground">{formatDateShort(billing.subscriptionExpiry)}</span>
                </>
              ) : null}
              {isInPaidRenewalWindow(billing) ? (
                <span className="block mt-2 text-amber-700 dark:text-amber-300 text-xs">
                  You are inside the {RENEWAL_REMINDER_DAYS}-day renewal window — completing checkout extends access without a gap.
                </span>
              ) : null}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-20 text-muted-foreground">
                <Loader2 className="w-5 h-5 animate-spin" /> Loading plans…
              </div>
            ) : plans.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">No published plans. Ask your platform admin.</p>
            ) : (
              <GymAdminPlanTierCards
                plans={plans}
                cycle={cycle}
                onCycleChange={setCycle}
                onPayOnline={(p) => goCheckout(p, cycle)}
                onRequestCustom={(p) => setEnterprisePlan(p)}
              />
            )}
          </CardContent>
        </Card>

        <EnterpriseEnrollmentDialog
          plan={enterprisePlan}
          open={enterprisePlan != null}
          onOpenChange={(o) => {
            if (!o) setEnterprisePlan(null);
          }}
          gymName={gym?.name}
          onSubmitted={() => {
            setEnterprisePlan(null);
            void load();
          }}
        />
      </div>
    </DashboardLayout>
  );
}
