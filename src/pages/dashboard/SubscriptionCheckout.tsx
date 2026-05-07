import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { getApiErrorMessage } from '@/lib/apiError';
import { broadcastCheckoutResult, closeCheckoutWindowSoon } from '@/lib/checkoutBroadcast';
import {
  computeOrderAmountPaise,
  formatInrFromPaise,
  formatInrFromPaiseWithDecimals,
  isPlanPayableOnline,
  planAmountPaise,
  planYearlyAmountPaise,
  type BillingMode,
  type DurationMonths,
} from '@/lib/checkoutPricing';
import { openRazorpayCheckout } from '@/lib/razorpay';
import { fetchSubscriptionPlans } from '@/lib/subscriptionPlans';
import { couponService, pricingService, razorpayService, type PricingPlan } from '@/services/endpoints';
import { Loader2, ShieldCheck, ArrowLeft, Sparkles, ExternalLink } from 'lucide-react';

const DURATIONS: { value: DurationMonths; label: string }[] = [
  { value: 1, label: '1 month' },
  { value: 3, label: '3 months' },
  { value: 6, label: '6 months' },
  { value: 12, label: '12 months' },
];

export default function SubscriptionCheckout() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const planIdParam = (searchParams.get('planId') || '').trim();
  const planIdNorm = planIdParam.toLowerCase();
  const cycleParam = searchParams.get('cycle') === 'yearly' ? 'yearly' : 'monthly';
  /** Opened from Billing / billing modal in a separate tab — results are broadcast and this tab closes. */
  const isCheckoutPopup = searchParams.get('checkoutWindow') === '1';

  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [fetchedPlan, setFetchedPlan] = useState<PricingPlan | null>(null);
  const [resolvingPlan, setResolvingPlan] = useState(false);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [billingMode, setBillingMode] = useState<BillingMode>(cycleParam);
  const [durationMonths, setDurationMonths] = useState<DurationMonths>(1);
  /** idle → creating order → Razorpay modal open → verifying signature on server */
  const [payPhase, setPayPhase] = useState<'idle' | 'creating' | 'razorpay_open' | 'verifying'>('idle');
  const [couponInput, setCouponInput] = useState('');
  const [couponApplied, setCouponApplied] = useState<{
    code: string;
    discount_paise: number;
    final_amount_paise: number;
    base_amount_paise: number;
  } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const loadPlans = useCallback(async () => {
    setLoadingPlans(true);
    try {
      const list = await fetchSubscriptionPlans();
      setPlans(list);
    } catch {
      setPlans([]);
    } finally {
      setLoadingPlans(false);
    }
  }, []);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  useEffect(() => {
    setFetchedPlan(null);
  }, [planIdParam]);

  useEffect(() => {
    setBillingMode(cycleParam);
  }, [cycleParam]);

  const planFromList = useMemo(
    () => (planIdParam ? plans.find((p) => String(p.id).toLowerCase() === planIdNorm) ?? null : null),
    [plans, planIdParam, planIdNorm],
  );

  useEffect(() => {
    if (loadingPlans || !planIdParam) {
      setResolvingPlan(false);
      return;
    }
    if (planFromList) {
      setResolvingPlan(false);
      return;
    }
    let cancelled = false;
    setResolvingPlan(true);
    (async () => {
      try {
        const { data } = await pricingService.get(planIdParam);
        if (!cancelled) setFetchedPlan(data?.id ? data : null);
      } catch {
        if (!cancelled) setFetchedPlan(null);
      } finally {
        if (!cancelled) setResolvingPlan(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadingPlans, planIdParam, planFromList]);

  const plan = planFromList ?? fetchedPlan;

  const amountPaise = useMemo(() => {
    if (!plan || !isPlanPayableOnline(plan)) return 0;
    return computeOrderAmountPaise(plan, billingMode, durationMonths);
  }, [plan, billingMode, durationMonths]);

  useEffect(() => {
    setCouponApplied(null);
    setCouponInput('');
  }, [plan?.id, billingMode, durationMonths]);

  const chargePaise = couponApplied ? couponApplied.final_amount_paise : amountPaise;

  const termLabel = billingMode === 'yearly' ? 'Annual subscription (12 months)' : `Prepaid ${durationMonths} month${durationMonths > 1 ? 's' : ''}`;

  const applyCoupon = async () => {
    if (!plan?.id) return;
    const code = couponInput.trim();
    if (!code) {
      toast({ title: 'Enter a code', variant: 'destructive' });
      return;
    }
    setCouponLoading(true);
    try {
      const { data } = await couponService.validate({
        code,
        plan_id: plan.id,
        billing_mode: billingMode,
        duration_months: billingMode === 'yearly' ? 12 : durationMonths,
      });
      if (!data.valid || data.final_amount_paise == null) {
        toast({ title: 'Coupon not applied', description: data.detail || 'Check the code and try again.', variant: 'destructive' });
        setCouponApplied(null);
        return;
      }
      setCouponApplied({
        code: (data.code || code).toUpperCase(),
        discount_paise: data.discount_paise ?? 0,
        final_amount_paise: data.final_amount_paise,
        base_amount_paise: data.base_amount_paise ?? amountPaise,
      });
      toast({
        title: 'Coupon applied',
        description: `Saving ${formatInrFromPaise(data.discount_paise ?? 0)} on this checkout.`,
      });
    } catch (err) {
      toast({ title: 'Coupon check failed', description: getApiErrorMessage(err), variant: 'destructive' });
      setCouponApplied(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePay = async () => {
    if (!plan?.id || !isPlanPayableOnline(plan)) {
      toast({ title: 'Invalid plan', description: 'Choose a paid tier or contact support for Enterprise.', variant: 'destructive' });
      return;
    }
    if (chargePaise < 100) {
      toast({ title: 'Invalid amount', variant: 'destructive' });
      return;
    }
    setPayPhase('creating');
    try {
      const { data: order } = await razorpayService.createOrder({
        plan_id: plan.id,
        billing_mode: billingMode,
        duration_months: billingMode === 'yearly' ? 12 : durationMonths,
        coupon_code: couponApplied ? couponApplied.code : undefined,
      });
      if (!order.key_id || !order.order_id) {
        toast({
          title: 'Payment gateway misconfigured',
          description: 'Missing Razorpay keys from the server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET for the API.',
          variant: 'destructive',
        });
        setPayPhase('idle');
        return;
      }
      let verificationStarted = false;
      await openRazorpayCheckout({
        keyId: order.key_id,
        orderId: order.order_id,
        amount: order.amount,
        currency: order.currency,
        planName: plan.name,
        userEmail: user?.email,
        userName: user?.name,
        onSuccess: async (paymentId, orderId, signature) => {
          verificationStarted = true;
          setPayPhase('verifying');
          try {
            await razorpayService.verify({
              razorpay_order_id: orderId,
              razorpay_payment_id: paymentId,
              razorpay_signature: signature,
              plan_id: plan.id,
            });
            setPayPhase('idle');
            if (isCheckoutPopup) {
              broadcastCheckoutResult({
                status: 'success',
                title: 'Payment successful',
                description: 'Your subscription is active. You can add members and trainers within your plan limits.',
              });
              closeCheckoutWindowSoon();
            } else {
              toast({
                title: 'Payment successful',
                description: 'Your subscription is active. You can now add members and trainers within your plan limits.',
              });
              navigate('/dashboard/billing');
            }
          } catch (err) {
            const msg = getApiErrorMessage(err);
            setPayPhase('idle');
            if (isCheckoutPopup) {
              broadcastCheckoutResult({
                status: 'verify_failed',
                title: 'Verification failed',
                description: msg,
              });
              closeCheckoutWindowSoon();
            } else {
              toast({ title: 'Verification failed', description: msg, variant: 'destructive' });
            }
          }
        },
        onFailure: async (reason) => {
          try {
            await razorpayService.checkoutEvent({ order_id: order.order_id, status: 'failed', reason });
          } catch {
            // ignore
          }
          setPayPhase('idle');
          if (isCheckoutPopup) {
            broadcastCheckoutResult({
              status: 'failed',
              title: 'Payment failed',
              description: reason || 'Try again from Billing.',
            });
            closeCheckoutWindowSoon();
          } else {
            toast({ title: 'Payment failed', description: reason || 'Try again.', variant: 'destructive' });
          }
        },
        onDismiss: async () => {
          if (verificationStarted) return;
          try {
            await razorpayService.checkoutEvent({
              order_id: order.order_id,
              status: 'cancelled',
              reason: 'User dismissed checkout',
            });
          } catch {
            // ignore
          }
          setPayPhase('idle');
          if (isCheckoutPopup) {
            broadcastCheckoutResult({
              status: 'cancelled',
              title: 'Checkout cancelled',
              description: 'No charge was made. You can try again from Billing.',
            });
            closeCheckoutWindowSoon();
          }
        },
      });
      setPayPhase('razorpay_open');
    } catch (err) {
      const msg = getApiErrorMessage(err);
      if (isCheckoutPopup) {
        broadcastCheckoutResult({ status: 'failed', title: 'Could not start payment', description: msg });
        closeCheckoutWindowSoon();
      } else {
        toast({ title: 'Could not start payment', description: msg, variant: 'destructive' });
      }
      setPayPhase('idle');
    }
  };

  if (loadingPlans || (planIdParam && !planFromList && resolvingPlan)) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center gap-2 py-20 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" /> {loadingPlans ? 'Loading checkout…' : 'Looking up plan…'}
        </div>
      </DashboardLayout>
    );
  }

  if (!planIdParam || !plan || !isPlanPayableOnline(plan)) {
    const noCatalog = !loadingPlans && plans.length === 0;
    const unknownId = !!planIdParam && !plan;
    const notPayable = !!plan && !isPlanPayableOnline(plan);
    return (
      <DashboardLayout>
        <div className="max-w-lg mx-auto py-12 text-center space-y-4">
          {noCatalog ? (
            <p className="text-muted-foreground">
              Subscription plans could not be loaded. Check your connection and that you are signed in as a gym admin, then try again.
            </p>
          ) : unknownId ? (
            <p className="text-muted-foreground">
              No plan matches this link. The plan may have been removed or the URL may be wrong. Open billing and choose a plan again.
            </p>
          ) : notPayable ? (
            <p className="text-muted-foreground">
              <span className="font-medium text-foreground">{plan.name}</span> is not available for online card checkout (no monthly price in paise). Use &quot;Request custom plan&quot; for enterprise tiers or ask a platform admin to set{' '}
              <span className="font-mono text-xs">amount_paise</span> on this plan.
            </p>
          ) : (
            <p className="text-muted-foreground">No plan selected. Open billing and choose a plan to continue.</p>
          )}
          <Button onClick={() => navigate('/dashboard/billing')}>Back to billing</Button>
        </div>
      </DashboardLayout>
    );
  }

  const monthlyPaise = planAmountPaise(plan);
  const yearlyFromPlan = planYearlyAmountPaise(plan);
  const yearlyPaise = yearlyFromPlan >= 100 ? yearlyFromPlan : Math.round(monthlyPaise * 12 * 0.83);

  return (
    <DashboardLayout>
      <div className="w-full max-w-5xl mx-auto min-w-0 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2 mb-2"
              onClick={() => {
                if (isCheckoutPopup) {
                  broadcastCheckoutResult({
                    status: 'cancelled',
                    title: 'Checkout closed',
                    description: 'You left checkout without paying.',
                  });
                  closeCheckoutWindowSoon();
                  return;
                }
                navigate('/dashboard/billing');
              }}
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
            <h1 className="font-display text-2xl font-bold text-foreground">Checkout</h1>
            <p className="text-sm text-muted-foreground mt-1">Secure payment powered by Razorpay · INR</p>
            {isCheckoutPopup && (
              <p className="text-xs text-muted-foreground mt-2 rounded-md border border-border bg-muted/30 px-3 py-2 max-w-xl">
                Checkout runs in this tab. After payment succeeds or fails, this tab closes automatically and your dashboard shows the result.
              </p>
            )}
          </div>
          <Badge variant="outline" className="w-fit shrink-0 border-primary/30">
            <ShieldCheck className="w-3.5 h-3.5 mr-1.5" /> Encrypted checkout
          </Badge>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          <Card className="lg:col-span-3 shadow-card border-border/80">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" /> Billing cycle
              </CardTitle>
              <CardDescription>Choose monthly prepaid terms or a discounted annual commitment.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex rounded-xl border border-border bg-muted/30 p-1 gap-1">
                <button
                  type="button"
                  className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition-colors ${
                    billingMode === 'monthly' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
                  onClick={() => setBillingMode('monthly')}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition-colors ${
                    billingMode === 'yearly' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
                  onClick={() => setBillingMode('yearly')}
                >
                  Yearly <span className="text-xs font-normal text-primary">Save vs 12× monthly</span>
                </button>
              </div>

              {billingMode === 'monthly' ? (
                <div className="space-y-3">
                  <Label className="text-foreground">Duration</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {DURATIONS.map((d) => (
                      <button
                        key={d.value}
                        type="button"
                        onClick={() => setDurationMonths(d.value)}
                        className={`rounded-lg border px-3 py-3 text-sm font-medium transition-colors ${
                          durationMonths === d.value
                            ? 'border-primary bg-primary/5 text-foreground'
                            : 'border-border bg-card text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Prepay for the selected period. Subscription extends from the payment date.
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground rounded-lg border border-dashed border-border p-4 bg-muted/20">
                  Annual billing charges once for a full year at the discounted yearly rate.
                  {plan.annual_display ? ` (${plan.annual_display})` : ''}
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 shadow-card border-border/80 h-fit">
            <CardHeader>
              <CardTitle className="text-lg">Order summary</CardTitle>
              <CardDescription>Plan & total due today</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="font-semibold text-foreground">{plan.name}</div>
                {plan.is_featured && (
                  <Badge className="mt-2 gradient-primary border-0 text-primary-foreground">Recommended</Badge>
                )}
                <p className="text-sm text-muted-foreground mt-2 line-clamp-3">{plan.description}</p>
              </div>
              <Separator />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Base rate</span>
                  <span>{formatInrFromPaise(monthlyPaise)} / mo</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Term</span>
                  <span className="text-right">{termLabel}</span>
                </div>
                {billingMode === 'yearly' && (
                  <div className="flex justify-between gap-4 text-xs text-muted-foreground">
                    <span>Yearly total reference</span>
                    <span>{formatInrFromPaise(yearlyPaise)} / yr</span>
                  </div>
                )}
              </div>
              <Separator />
              <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-3">
                <Label className="text-foreground text-sm">Coupon code</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. LAUNCH2026"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value.toUpperCase());
                      setCouponApplied(null);
                    }}
                    className="font-mono uppercase bg-background"
                  />
                  <Button type="button" variant="secondary" onClick={() => void applyCoupon()} disabled={couponLoading || !couponInput.trim()}>
                    {couponLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
                  </Button>
                </div>
                {couponApplied && (
                  <p className="text-xs text-primary font-medium">
                    {couponApplied.code} · −{formatInrFromPaise(couponApplied.discount_paise)}
                  </p>
                )}
                <p className="text-[11px] text-muted-foreground">
                  Discounts are verified on the server with your plan and billing cycle. Promotional codes are issued by GymPoint.
                </p>
              </div>
              <Separator />
              <div className="space-y-2 text-sm">
                {couponApplied && (
                  <div className="flex justify-between gap-4 text-muted-foreground">
                    <span>Subtotal</span>
                    <span className="line-through">{formatInrFromPaiseWithDecimals(couponApplied.base_amount_paise)}</span>
                  </div>
                )}
                {couponApplied && (
                  <div className="flex justify-between gap-4 text-primary">
                    <span>Coupon</span>
                    <span>−{formatInrFromPaiseWithDecimals(couponApplied.discount_paise)}</span>
                  </div>
                )}
              </div>
              <div className="flex justify-between items-baseline gap-4">
                <span className="font-medium text-foreground">Total due</span>
                <span className="text-2xl font-display font-bold text-foreground">{formatInrFromPaiseWithDecimals(chargePaise)}</span>
              </div>
              <Button
                className="w-full gradient-primary border-0 text-primary-foreground h-11"
                disabled={payPhase !== 'idle' || chargePaise < 100}
                onClick={() => void handlePay()}
              >
                {payPhase === 'creating' ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating secure order…
                  </>
                ) : payPhase === 'razorpay_open' ? (
                  <>
                    <ExternalLink className="w-4 h-4 mr-2 opacity-90" /> Complete payment in Razorpay…
                  </>
                ) : payPhase === 'verifying' ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying payment…
                  </>
                ) : (
                  `Pay ${formatInrFromPaise(chargePaise)}`
                )}
              </Button>
              {payPhase === 'razorpay_open' && (
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  If you do not see the Razorpay window, check for a blocked popup, another monitor, or browser extensions (ad blockers).
                </p>
              )}
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                By paying you agree to extend your GymPoint subscription for the selected term. Renewal reminders may be sent before expiry.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
