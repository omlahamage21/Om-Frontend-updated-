import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  computeOrderAmountPaise,
  formatInrFromPaise,
  formatInrFromPaiseWithDecimals,
  isPlanPayableOnline,
  planAmountPaise,
  type BillingMode,
} from '@/lib/checkoutPricing';
import { cn } from '@/lib/utils';
import type { PricingPlan } from '@/services/endpoints';
import { Check, Sparkles, Users, UserCog } from 'lucide-react';

type Props = {
  plans: PricingPlan[];
  cycle: BillingMode;
  onCycleChange: (cycle: BillingMode) => void;
  onPayOnline: (plan: PricingPlan) => void;
  onRequestCustom: (plan: PricingPlan) => void;
  compact?: boolean;
};

function tierContactOnly(plan: PricingPlan, index: number, total: number): boolean {
  const ok = isPlanPayableOnline(plan);
  if (total === 1 && !ok) return true;
  if (total === 2 && index === 1 && !ok) return true;
  if (total >= 3 && index === 2 && !ok) return true;
  return false;
}

export default function GymAdminPlanTierCards({ plans, cycle, onCycleChange, onPayOnline, onRequestCustom, compact }: Props) {
  const row = [...plans].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)).slice(0, 3);
  const n = row.length;
  const yearly = cycle === 'yearly';

  return (
    <div className="space-y-5">
      <div
        className={cn(
          'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-border/80 bg-gradient-to-br from-muted/40 via-background to-muted/20 px-4 py-4 sm:px-5',
          compact && 'py-3',
        )}
      >
        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground">Billing cycle</p>
          <p className="text-xs text-muted-foreground max-w-md">
            Toggle yearly to see bundled annual pricing. All amounts include GST as shown at checkout.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Label
            htmlFor="gym-admin-billing-cycle"
            className={cn('text-sm cursor-pointer', !yearly ? 'font-semibold text-foreground' : 'text-muted-foreground')}
          >
            Monthly
          </Label>
          <Switch
            id="gym-admin-billing-cycle"
            checked={yearly}
            onCheckedChange={(c) => onCycleChange(c ? 'yearly' : 'monthly')}
            aria-label="Toggle yearly billing"
          />
          <Label
            htmlFor="gym-admin-billing-cycle"
            className={cn('text-sm cursor-pointer', yearly ? 'font-semibold text-foreground' : 'text-muted-foreground')}
          >
            Yearly
          </Label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {row.map((p, idx) => {
          const contactOnly = tierContactOnly(p, idx, n);
          const payable = isPlanPayableOnline(p);
          const monthlyPaise = planAmountPaise(p);
          const yearlyPaise = payable ? computeOrderAmountPaise(p, 'yearly', 1) : 0;
          const displayPaise = yearly ? yearlyPaise : monthlyPaise;
          const equivMonthly =
            yearly && yearlyPaise >= 100 ? Math.round(yearlyPaise / 12) : monthlyPaise;
          const rawAnnual = monthlyPaise * 12;
          const savingsPct =
            yearly && payable && rawAnnual > 0 && yearlyPaise > 0
              ? Math.max(0, Math.round((1 - yearlyPaise / rawAnnual) * 100))
              : 0;
          const feats = Array.isArray(p.features) ? p.features.filter(Boolean).slice(0, 6) : [];

          return (
            <div
              key={p.id}
              className={cn(
                'relative flex flex-col rounded-2xl border bg-card p-5 sm:p-6 shadow-sm transition-shadow hover:shadow-md',
                p.is_featured && 'border-primary/50 ring-2 ring-primary/20 shadow-md md:scale-[1.02] z-[1]',
                contactOnly && 'border-dashed bg-muted/15',
                !p.is_featured && !contactOnly && 'border-border',
              )}
            >
              {p.is_featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="gradient-primary border-0 text-primary-foreground shadow gap-1 px-3 py-0.5">
                    <Sparkles className="w-3 h-3" /> Popular
                  </Badge>
                </div>
              )}
              <div className="space-y-1 pt-1">
                <h3 className="text-lg font-display font-bold tracking-tight text-foreground">{p.name}</h3>
                <p className="text-xs text-muted-foreground line-clamp-2 min-h-[2.25rem]">{p.description}</p>
              </div>

              <div className="mt-5 space-y-1">
                {payable && displayPaise >= 100 ? (
                  <>
                    <div className="flex items-baseline gap-1 flex-wrap">
                      <span className="text-3xl font-display font-bold text-foreground tabular-nums">
                        {formatInrFromPaise(displayPaise)}
                      </span>
                      <span className="text-sm text-muted-foreground">{yearly ? '/ year' : '/ month'}</span>
                    </div>
                    {yearly && (
                      <p className="text-xs text-muted-foreground">
                        ≈ {formatInrFromPaiseWithDecimals(equivMonthly)} / mo billed annually
                        {savingsPct > 0 ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium"> · Save ~{savingsPct}%</span>
                        ) : null}
                      </p>
                    )}
                  </>
                ) : (
                  <div className="text-xl font-semibold text-foreground">{p.price_display || 'Custom'}</div>
                )}
              </div>

              <ul className="mt-4 space-y-2 flex-1">
                {feats.map((f, i) => (
                  <li key={`${p.id}-f-${i}`} className="flex gap-2 text-xs text-muted-foreground leading-snug">
                    <Check className="w-3.5 h-3.5 shrink-0 text-primary mt-0.5" aria-hidden />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-muted-foreground border-t border-border/60 pt-4">
                {p.max_members != null && (
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    Up to {p.max_members === 0 ? '∞' : p.max_members} members
                  </span>
                )}
                {p.max_trainers != null && (
                  <span className="inline-flex items-center gap-1">
                    <UserCog className="w-3.5 h-3.5" />
                    {p.max_trainers === 0 ? 'Unlimited' : `${p.max_trainers}`} trainers
                  </span>
                )}
                {typeof p.duration_days === 'number' && p.duration_days > 0 && (
                  <span className="w-full text-[11px] opacity-80">Term after payment: {p.duration_days} days</span>
                )}
              </div>

              {contactOnly ? (
                <Button variant="secondary" className="mt-5 w-full" onClick={() => onRequestCustom(p)}>
                  Request quote
                </Button>
              ) : (
                <Button
                  className={cn('mt-5 w-full', p.is_featured && 'gradient-primary border-0 text-primary-foreground shadow-sm')}
                  variant={p.is_featured ? 'default' : 'outline'}
                  onClick={() => (payable ? onPayOnline(p) : onRequestCustom(p))}
                >
                  {payable ? 'Continue to checkout' : 'Request quote'}
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
