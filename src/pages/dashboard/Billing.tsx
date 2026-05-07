import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, ShieldCheck, CreditCard, RefreshCw, CalendarDays, AlertCircle, ArrowRight, FileDown } from 'lucide-react';
import { EnterpriseEnrollmentDialog } from '@/components/EnterpriseEnrollmentDialog';
import { getApiErrorMessage } from '@/lib/apiError';
import {
  computeBillingState,
  formatDateShort,
  isActivePaidOutsideRenewalWindow,
  isInPaidRenewalWindow,
  RENEWAL_REMINDER_DAYS,
} from '@/lib/billing';
import { formatInrFromPaiseWithDecimals, isPlanPayableOnline } from '@/lib/checkoutPricing';
import { downloadSubscriptionInvoicePdf } from '@/lib/subscriptionInvoicePdf';
import { gymService, platformInvoiceService, razorpayService, type Gym, type PricingPlan } from '@/services/endpoints';
import { subscribeCheckoutResults } from '@/lib/checkoutBroadcast';
import { fetchSubscriptionPlans } from '@/lib/subscriptionPlans';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

type PaymentRow = {
  id: string;
  order_id: string;
  payment_id: string | null;
  amount: number;
  currency: string;
  status: string;
  plan_id: string | null;
  plan_name?: string | null;
  billing_mode?: string | null;
        duration_months?: number | null;
        duration_days?: number | null;
        failure_reason?: string | null;
  created_at: string;
  paid_at: string | null;
};

function paymentStatusStyles(status: string) {
  const s = String(status).toLowerCase();
  if (s === 'paid') return { border: 'border-emerald-500/35', bg: 'bg-emerald-500/[0.06]', badge: 'bg-emerald-600 hover:bg-emerald-600 text-white border-0' };
  if (s === 'failed') return { border: 'border-red-500/40', bg: 'bg-red-500/[0.06]', badge: 'bg-red-600 hover:bg-red-600 text-white border-0' };
  if (s === 'cancelled' || s === 'canceled')
    return { border: 'border-amber-500/40', bg: 'bg-amber-500/[0.08]', badge: 'bg-amber-600 hover:bg-amber-600 text-white border-0' };
  return { border: 'border-border', bg: 'bg-card/60', badge: '' };
}

export default function Billing() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [gym, setGym] = useState<Gym | null>(null);
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [enterprisePlan, setEnterprisePlan] = useState<PricingPlan | null>(null);

  const billing = useMemo(() => computeBillingState(gym), [gym]);
  const hidePrimaryCheckout = isActivePaidOutsideRenewalWindow(billing);
  const renewalSoon = isInPaidRenewalWindow(billing);

  const load = async () => {
    setLoading(true);
    let gymErr: unknown = null;
    try {
      const plans = await fetchSubscriptionPlans();
      setPlans(plans);
    } catch {
      setPlans([]);
    }
    try {
      const gymRes = await gymService.me();
      setGym(gymRes.data);
    } catch (err) {
      gymErr = err;
      setGym(null);
    }
    try {
      const payRes = await razorpayService.payments();
      setPayments(Array.isArray(payRes.data) ? (payRes.data as PaymentRow[]) : []);
    } catch {
      setPayments([]);
    }
    if (gymErr) {
      toast({ title: 'Could not load gym profile', description: getApiErrorMessage(gymErr), variant: 'destructive' });
    }
    setLoading(false);
  };

  const loadRef = useRef(load);
  loadRef.current = load;

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return subscribeCheckoutResults(() => {
      void loadRef.current();
    });
  }, []);

  const goToCheckout = (plan: PricingPlan, indexInSorted: number, totalPlans: number, cycle: 'monthly' | 'yearly' = 'monthly') => {
    if (!plan?.id) return;
    if (totalPlans === 1 && !isPlanPayableOnline(plan)) {
      setEnterprisePlan(plan);
      return;
    }
    const thirdTierCustom = totalPlans >= 3 && indexInSorted === 2 && !isPlanPayableOnline(plan);
    const secondOfTwoCustom = totalPlans === 2 && indexInSorted === 1 && !isPlanPayableOnline(plan);
    if (thirdTierCustom || secondOfTwoCustom) {
      setEnterprisePlan(plan);
      return;
    }
    navigate(`/dashboard/billing/checkout?planId=${encodeURIComponent(plan.id)}&cycle=${cycle}`);
  };

  const smartContinue = () => {
    const sorted = [...plans].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    if (sorted.length === 0) {
      toast({
        title: 'No plans available',
        description: 'Ask your platform admin to publish subscription plans.',
        variant: 'destructive',
      });
      return;
    }
    const payable = sorted.find(isPlanPayableOnline);
    if (payable) {
      goToCheckout(payable, sorted.indexOf(payable), sorted.length);
      return;
    }
    goToCheckout(sorted[0], 0, sorted.length);
  };

  const downloadPdf = async (p: PaymentRow) => {
    try {
      const { data: platform } = await platformInvoiceService.get().catch(() => ({ data: null }));
      await downloadSubscriptionInvoicePdf(
        {
          gymName: gym?.name || 'Gym',
          contactPerson: user?.name ?? null,
          customerEmail: user?.email ?? null,
          clientPhone: user?.phone ?? null,
          clientAddress: gym?.address ?? null,
          clientGstin: null,
          planName: p.plan_name ?? null,
          billingMode: p.billing_mode ?? null,
          durationMonths: p.duration_months ?? null,
          durationDays: p.duration_days ?? null,
          orderId: p.order_id,
          paymentId: p.payment_id,
          amountPaise: p.amount,
          currency: p.currency || 'INR',
          status: p.status,
          createdAt: p.created_at,
          paidAt: p.paid_at,
          failureReason: p.failure_reason ?? null,
        },
        platform,
      );
    } catch (e) {
      toast({ title: 'PDF failed', description: getApiErrorMessage(e), variant: 'destructive' });
    }
  };

  return (
    <DashboardLayout>
      <div className="w-full max-w-6xl mx-auto min-w-0">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">Billing</h2>
            <p className="text-muted-foreground text-sm mt-1 max-w-2xl">
              Subscription, Razorpay orders, and PDF receipts. Promos apply on checkout before you pay.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link to="/dashboard/billing/current-plan">Current plan</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link to="/dashboard/billing/upgrade">Upgrade / renew</Link>
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading…
          </div>
        ) : (
          <>
            <div className="grid lg:grid-cols-3 gap-4 mb-6">
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-primary" /> Subscription status
                  </CardTitle>
                  <CardDescription>Your current access state</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">State</span>
                    <Badge variant={billing.state === 'active' ? 'default' : billing.state === 'expired' ? 'destructive' : 'secondary'}>
                      {billing.state.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Valid until</span>
                    <span className="text-sm font-medium">{formatDateShort(billing.subscriptionExpiry)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Trial/grace ends</span>
                    <span className="text-sm font-medium">
                      {billing.state === 'trial' ? formatDateShort(billing.trialExpiresAt) : formatDateShort(billing.graceExpiresAt)}
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-primary" /> Days left
                  </CardTitle>
                  <CardDescription>Trial / grace / active remaining</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-3xl font-display font-bold text-foreground">
                    {billing.daysLeft == null ? '—' : billing.daysLeft}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {billing.state === 'active'
                      ? renewalSoon
                        ? `Renewal window: ${RENEWAL_REMINDER_DAYS} days or fewer before access ends.`
                        : 'Your subscription is active.'
                      : billing.state === 'trial'
                        ? 'You are in the free trial period.'
                        : billing.state === 'grace'
                          ? 'Grace period is active. Subscribe to avoid interruption.'
                          : 'Subscription is required to continue using gym features.'}
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-primary" /> Quick actions
                  </CardTitle>
                  <CardDescription>Refresh, review plan, or open checkout</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={load}>
                      <RefreshCw className="w-4 h-4 mr-2" /> Refresh
                    </Button>
                  </div>
                  {hidePrimaryCheckout ? (
                    <div className="rounded-xl border border-border/80 bg-muted/20 px-3 py-3 text-xs text-muted-foreground leading-relaxed">
                      You have more than {RENEWAL_REMINDER_DAYS} days of paid access left. Checkout is available again in the renewal window or from{' '}
                      <Link to="/dashboard/billing/upgrade" className="text-primary font-medium underline-offset-2 hover:underline">
                        Upgrade / renew
                      </Link>
                      .
                    </div>
                  ) : (
                    <Button className="gradient-primary border-0 text-primary-foreground w-full sm:w-auto" onClick={smartContinue}>
                      {renewalSoon ? 'Renew or upgrade' : 'Continue to checkout'}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Plans</CardTitle>
                  <CardDescription>Choose the plan that fits your gym</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {plans.length === 0 ? (
                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" /> No plans available right now.
                    </div>
                  ) : (
                    (() => {
                      const sorted = [...plans].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
                      const n = sorted.length;
                      return sorted.map((p, idx) => {
                        const thirdTierCustom = n >= 3 && idx === 2 && !isPlanPayableOnline(p);
                        const onlyEnterprise = n === 1 && !isPlanPayableOnline(p);
                        const secondOfTwoCustom = n === 2 && idx === 1 && !isPlanPayableOnline(p);
                        const showCustomCta = thirdTierCustom || onlyEnterprise || secondOfTwoCustom;
                        return (
                          <div key={p.id} className="rounded-xl border border-border p-4 bg-card/50">
                            <div className="flex items-start justify-between gap-4">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className="font-semibold text-foreground truncate">{p.name}</h3>
                                  {p.is_featured && (
                                    <Badge className="gradient-primary border-0 text-primary-foreground">Recommended</Badge>
                                  )}
                                </div>
                                <div className="text-lg font-display font-bold text-foreground mt-1">
                                  {p.price_display}
                                  <span className="text-sm font-normal text-muted-foreground">{p.period_label || '/month'}</span>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">{p.description}</p>
                                {Array.isArray(p.features) && p.features.length > 0 && (
                                  <ul className="mt-2 text-xs text-muted-foreground space-y-1 list-disc pl-4">
                                    {p.features.map((f, i) => (
                                      <li key={`${p.id}-f-${i}`} className="leading-snug">
                                        {f}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                              <Button
                                onClick={() => goToCheckout(p, idx, n)}
                                className={p.is_featured ? 'gradient-primary border-0 text-primary-foreground shrink-0' : 'shrink-0'}
                                variant={p.is_featured ? 'default' : 'outline'}
                              >
                                {showCustomCta ? 'Request custom plan' : 'Continue'}
                              </Button>
                            </div>
                          </div>
                        );
                      });
                    })()
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Payment history</CardTitle>
                  <CardDescription>Razorpay subscription orders for your account</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {payments.length === 0 ? (
                    <div className="text-sm text-muted-foreground">No payments yet.</div>
                  ) : (
                    payments.slice(0, 12).map((p) => {
                      const st = paymentStatusStyles(p.status);
                      return (
                        <div
                          key={p.id}
                          className={cn('rounded-xl border p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4', st.border, st.bg)}
                        >
                          <div className="min-w-0 space-y-2 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-foreground font-mono truncate">{p.order_id}</span>
                              <Badge variant="secondary" className={cn('text-[10px] uppercase tracking-wide', st.badge)}>
                                {String(p.status).toUpperCase()}
                              </Badge>
                            </div>
                            <div className="text-sm text-foreground">
                              <span className="text-muted-foreground">Plan: </span>
                              <span className="font-medium">{p.plan_name || p.plan_id || '—'}</span>
                              {p.billing_mode ? (
                                <span className="text-muted-foreground">
                                  {' '}
                                  · {p.billing_mode}
                                  {p.duration_months ? ` · ${p.duration_months} mo` : ''}
                                </span>
                              ) : null}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {formatInrFromPaiseWithDecimals(p.amount)} · Created {new Date(p.created_at).toLocaleString('en-IN')}
                              {p.paid_at ? ` · Paid ${new Date(p.paid_at).toLocaleString('en-IN')}` : ''}
                            </div>
                            {p.failure_reason ? (
                              <p className="text-xs text-red-600 dark:text-red-400 leading-snug">Reason: {p.failure_reason}</p>
                            ) : null}
                          </div>
                          <div className="flex flex-wrap gap-2 shrink-0">
                            {String(p.status).toLowerCase() === 'paid' && (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="border-emerald-600/40"
                                onClick={() => void downloadPdf(p)}
                              >
                                <FileDown className="w-4 h-4 mr-2" />
                                Invoice PDF
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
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
    </DashboardLayout>
  );
}
