import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { computeBillingState, formatDateShort, isInPaidRenewalWindow, RENEWAL_REMINDER_DAYS } from '@/lib/billing';
import { fetchSubscriptionPlans } from '@/lib/subscriptionPlans';
import { gymService, type Gym, type PricingPlan } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Crown, CalendarDays, Users, UserCog, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';

export default function BillingCurrentPlan() {
  const { toast } = useToast();
  const [gym, setGym] = useState<Gym | null>(null);
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [loading, setLoading] = useState(true);

  const billing = useMemo(() => computeBillingState(gym), [gym]);

  const currentPlan = useMemo(() => {
    const id = gym?.current_plan_id ? String(gym.current_plan_id).toLowerCase() : '';
    if (!id) return null;
    return plans.find((p) => String(p.id).toLowerCase() === id) ?? null;
  }, [gym?.current_plan_id, plans]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [gymRes, list] = await Promise.all([gymService.me(), fetchSubscriptionPlans()]);
        if (!cancelled) {
          setGym(gymRes.data);
          setPlans(list);
        }
      } catch (e) {
        if (!cancelled) {
          toast({ title: 'Could not load plan', description: getApiErrorMessage(e), variant: 'destructive' });
          setGym(null);
          setPlans([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [toast]);

  const renewal = isInPaidRenewalWindow(billing);

  return (
    <DashboardLayout>
      <div className="w-full max-w-5xl mx-auto min-w-0 space-y-6">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">Current plan</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Live subscription tied to your gym. Renewals can be completed from Upgrade / renew.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 py-16 text-muted-foreground justify-center">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading…
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="outline" size="sm">
                <Link to="/dashboard/billing">Back to billing</Link>
              </Button>
              <Button asChild className="gradient-primary border-0 text-primary-foreground" size="sm">
                <Link to="/dashboard/billing/upgrade">
                  Upgrade / renew <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>

            <Card className="shadow-card border-border/80 overflow-hidden">
              <CardHeader className="bg-gradient-to-br from-muted/50 via-background to-muted/30 border-b border-border/60">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                      <Crown className="w-5 h-5 text-primary shrink-0" />
                      {currentPlan?.name || gym?.plan || 'No catalog plan linked'}
                    </CardTitle>
                    <CardDescription>
                      {currentPlan?.description || 'Your gym is on a platform subscription. Details below reflect your gym record.'}
                    </CardDescription>
                  </div>
                  <Badge
                    variant={billing.state === 'active' ? 'default' : billing.state === 'expired' ? 'destructive' : 'secondary'}
                    className="shrink-0 capitalize"
                  >
                    {billing.state}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                {renewal && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-950 dark:text-amber-100 flex gap-3 items-start">
                    <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Renewal window ({RENEWAL_REMINDER_DAYS} days)</p>
                      <p className="text-xs opacity-90 mt-1">
                        Your access ends {formatDateShort(billing.subscriptionExpiry)}. Renew early to avoid interruption.
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-border/80 p-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      <CalendarDays className="w-3.5 h-3.5" /> Subscription end
                    </div>
                    <p className="text-lg font-semibold text-foreground">{formatDateShort(billing.subscriptionExpiry)}</p>
                    <p className="text-xs text-muted-foreground">
                      {billing.daysLeft != null ? `${billing.daysLeft} calendar day(s) remaining on active access.` : '—'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/80 p-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      <ShieldCheck className="w-3.5 h-3.5" /> Catalog limits
                    </div>
                    <div className="flex flex-wrap gap-3 text-sm text-foreground">
                      {currentPlan?.max_members != null && (
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          {currentPlan.max_members === 0 ? 'Unlimited members' : `Up to ${currentPlan.max_members} members`}
                        </span>
                      )}
                      {currentPlan?.max_trainers != null && (
                        <span className="inline-flex items-center gap-1.5">
                          <UserCog className="w-4 h-4 text-muted-foreground" />
                          {currentPlan.max_trainers === 0 ? 'Unlimited trainers' : `${currentPlan.max_trainers} trainers`}
                        </span>
                      )}
                      {!currentPlan && <span className="text-muted-foreground text-sm">Link a catalog plan after your next checkout.</span>}
                    </div>
                  </div>
                </div>

                {currentPlan && Array.isArray(currentPlan.features) && currentPlan.features.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="text-sm font-semibold text-foreground mb-3">Included features</h3>
                      <ul className="grid sm:grid-cols-2 gap-2">
                        {currentPlan.features.filter(Boolean).map((f, i) => (
                          <li key={i} className="text-sm text-muted-foreground flex gap-2">
                            <span className="text-primary mt-0.5">✓</span>
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
