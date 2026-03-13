import { Link, useNavigate } from 'react-router-dom';
import PublicLayout from '@/components/PublicLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Check, X, ArrowRight, Sparkles, HelpCircle, ChevronDown, ChevronUp,
  Plus, Pencil, Trash2, Loader2,
} from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { pricingService, razorpayService, type PricingPlan } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';
import { openRazorpayCheckout } from '@/lib/razorpay';

// Fallback plans shown when API returns empty or fails (so pricing page is never blank)
const FALLBACK_PLANS: PricingPlan[] = [
  {
    id: 'fallback-1',
    name: 'Starter Studio',
    price_display: '₹1,499',
    period_label: '/month',
    annual_display: '₹14,990/year (save 17%)',
    annual_display_alt: 'Billed annually as ₹14,990',
    description: 'Ideal for boutique studios and single-location gyms starting their digital journey.',
    features: [
      'Up to 150 active members',
      'Standard analytics dashboard',
      'Payment tracking with basic reports',
      'Lead capture and inquiry management',
      'Email support (Mon–Fri, 10am–7pm IST)',
    ],
    cta_label: 'Start with Starter Studio',
    is_featured: false,
    sort_order: 1,
    amount_paise: 149900,
  },
  {
    id: 'fallback-2',
    name: 'Growth Gym Plus',
    price_display: '₹2,999',
    period_label: '/month',
    annual_display: '₹29,990/year (save 17%)',
    annual_display_alt: 'Billed annually as ₹29,990',
    description: 'Best for growing gyms in cities like Mumbai, Delhi, and Bengaluru that want AI-powered experiences.',
    features: [
      'Up to 600 active members',
      'Advanced revenue & member analytics',
      'Automated payment reminders & GST-ready summaries',
      'AI diet & workout plans for all members',
      'Trainer and staff management',
      'Priority email & WhatsApp support',
    ],
    cta_label: 'Choose Growth Gym Plus',
    is_featured: true,
    sort_order: 2,
    amount_paise: 299900,
  },
  {
    id: 'fallback-3',
    name: 'Elite Chain Enterprise',
    price_display: 'Talk to sales',
    period_label: '',
    annual_display: 'Custom pricing for multi-city chains',
    annual_display_alt: 'Custom annual pricing',
    description: 'Designed for chains and multi-city brands across India.',
    features: [
      'Unlimited members and locations',
      'Custom BI dashboards and data warehouse exports',
      'Centralised billing and franchise-wise reporting',
      'Dedicated success manager',
      'Custom AI models tuned to your brand programs',
      '24x7 priority support with SLA',
    ],
    cta_label: 'Schedule enterprise demo',
    is_featured: false,
    sort_order: 3,
    amount_paise: undefined,
  },
];

const faqs = [
  { q: 'Can I switch plans later?', a: 'Yes! Upgrades take effect immediately, and downgrades apply at your next billing cycle.' },
  { q: 'What happens after the 14-day trial?', a: 'You\'ll be prompted to choose a plan. No automatic charges.' },
  { q: 'Do you offer discounts for annual billing?', a: 'Yes, annual billing saves you 17% compared to monthly billing.' },
  { q: 'Is there a setup fee?', a: 'No. All plans are completely free to set up.' },
  { q: 'Can I get a refund?', a: 'We offer a 7-day refund policy from the date of purchase.' },
  { q: 'What payment methods do you accept?', a: 'We accept UPI, credit/debit cards, net banking, and wire transfers.' },
];

/** Format paise to Indian Rupees display (e.g. 149900 -> "₹1,499") */
function formatCurrencyFromPaise(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(rupees);
}

/** Annual discount factor (17% off when billed annually) */
const ANNUAL_DISCOUNT = 0.83;

/** Get display price and optional annual amount for a plan. When annual is true and amount_paise exists, computes annual amount. */
function getPlanDisplayPrice(
  plan: PricingPlan,
  annual: boolean,
): { mainPrice: string; periodLabel: string; annualAmountPaise?: number; isCustomPrice?: boolean } {
  const hasAmount = plan.amount_paise != null && plan.amount_paise >= 100;
  if (annual && hasAmount) {
    const annualPaise = Math.round(plan.amount_paise! * 12 * ANNUAL_DISCOUNT);
    return {
      mainPrice: formatCurrencyFromPaise(annualPaise),
      periodLabel: '/year',
      annualAmountPaise: annualPaise,
    };
  }
  if (annual && !hasAmount) {
    return {
      mainPrice: plan.annual_display || plan.price_display,
      periodLabel: '',
      isCustomPrice: true,
    };
  }
  return {
    mainPrice: plan.price_display,
    periodLabel: plan.period_label || '/month',
  };
}

const defaultPlanForm = {
  name: '',
  price_display: '',
  period_label: '/month',
  annual_display: '',
  annual_display_alt: '',
  description: '',
  features: '' as string | string[],
  cta_label: '',
  is_featured: false,
  sort_order: 0,
  amount_paise: '' as string | number,
};

function planFormToPayload(form: typeof defaultPlanForm): Record<string, unknown> {
  const features = Array.isArray(form.features)
    ? form.features.filter(Boolean)
    : String(form.features || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
  const amountPaise = typeof form.amount_paise === 'number' ? form.amount_paise : parseInt(String(form.amount_paise), 10);
  return {
    name: form.name.trim(),
    price_display: form.price_display.trim(),
    period_label: form.period_label.trim() || '/month',
    annual_display: form.annual_display.trim() || null,
    annual_display_alt: form.annual_display_alt.trim() || null,
    description: form.description.trim(),
    features,
    cta_label: form.cta_label.trim() || null,
    is_featured: form.is_featured,
    sort_order: typeof form.sort_order === 'number' ? form.sort_order : parseInt(String(form.sort_order), 10) || 0,
    amount_paise: !Number.isNaN(amountPaise) && amountPaise >= 100 ? amountPaise : null,
  };
}

export default function Pricing() {
  const revealRef = useScrollReveal();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [annual, setAnnual] = useState(false);
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const isMasterAdmin = user?.role === 'master_admin';

  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PricingPlan | null>(null);
  const [planToDelete, setPlanToDelete] = useState<PricingPlan | null>(null);
  const [form, setForm] = useState(defaultPlanForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [payingPlanId, setPayingPlanId] = useState<string | null>(null);

  const loadPlans = useCallback(() => {
    setLoading(true);
    setError(null);
    pricingService
      .getPublic()
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : [];
        setPlans(data.length > 0 ? data : FALLBACK_PLANS);
      })
      .catch((err) => {
        setPlans(FALLBACK_PLANS);
        setError(null);
        toast({ title: 'Using default plans', description: 'Could not load from server. Showing default pricing.' });
      })
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const openCreate = () => {
    setEditingPlan(null);
    setForm(defaultPlanForm);
    setFormOpen(true);
  };

  const openEdit = (plan: PricingPlan) => {
    setEditingPlan(plan);
    setForm({
      name: plan.name,
      price_display: plan.price_display ?? '',
      period_label: plan.period_label ?? '/month',
      annual_display: plan.annual_display ?? '',
      annual_display_alt: plan.annual_display_alt ?? '',
      description: plan.description ?? '',
      features: (plan.features || []).join('\n'),
      cta_label: plan.cta_label ?? '',
      is_featured: plan.is_featured ?? false,
      sort_order: plan.sort_order ?? 0,
      amount_paise: plan.amount_paise ?? '',
    });
    setFormOpen(true);
  };

  const handleSubmit = () => {
    const payload = planFormToPayload(form);
    if (!payload.name || !payload.price_display || !payload.description || (payload.features as string[]).length === 0) {
      toast({ title: 'Validation', description: 'Name, price, description and at least one feature are required.', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    if (editingPlan) {
      pricingService
        .update(editingPlan.id, payload as Partial<PricingPlan>)
        .then(() => {
          toast({ title: 'Success', description: 'Plan updated.' });
          setFormOpen(false);
          loadPlans();
        })
        .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
        .finally(() => setSubmitting(false));
    } else {
      pricingService
        .create(payload as Parameters<typeof pricingService.create>[0])
        .then(() => {
          toast({ title: 'Success', description: 'Plan created.' });
          setFormOpen(false);
          loadPlans();
        })
        .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
        .finally(() => setSubmitting(false));
    }
  };

  const handleDelete = () => {
    if (!planToDelete) return;
    setDeleting(true);
    pricingService
      .delete(planToDelete.id)
      .then(() => {
        toast({ title: 'Success', description: 'Plan deleted.' });
        setDeleteOpen(false);
        setPlanToDelete(null);
        loadPlans();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setDeleting(false));
  };

  const handlePlanCta = async (plan: PricingPlan) => {
    if (!isAuthenticated) {
      navigate('/register');
      return;
    }
    const amountPaise = plan.amount_paise ?? 0;
    if (!amountPaise) {
      navigate('/dashboard/subscriptions');
      return;
    }
    const display = getPlanDisplayPrice(plan, annual);
    const orderAmountPaise = display.annualAmountPaise ?? amountPaise;
    setPayingPlanId(plan.id);
    try {
      const orderPayload = String(plan.id).startsWith('fallback')
        ? { amount_paise: orderAmountPaise }
        : { plan_id: plan.id, amount_paise: orderAmountPaise };
      const { data: order } = await razorpayService.createOrder(orderPayload);
      await openRazorpayCheckout({
        keyId: order.key_id,
        orderId: order.order_id,
        amount: order.amount,
        planName: plan.name,
        userEmail: user?.email,
        userName: user?.name,
        onSuccess: async (paymentId, orderId, signature) => {
          try {
            await razorpayService.verify({
              razorpay_order_id: orderId,
              razorpay_payment_id: paymentId,
              razorpay_signature: signature,
              plan_id: String(plan.id).startsWith('fallback') ? undefined : plan.id,
            });
            toast({ title: 'Payment successful', description: `Thank you! Your subscription for ${plan.name} is active.` });
            navigate('/dashboard/subscriptions');
          } catch (err) {
            toast({ title: 'Verification failed', description: getApiErrorMessage(err), variant: 'destructive' });
          } finally {
            setPayingPlanId(null);
          }
        },
        onDismiss: () => setPayingPlanId(null),
      });
    } catch (err) {
      toast({ title: 'Payment failed', description: getApiErrorMessage(err), variant: 'destructive' });
      setPayingPlanId(null);
    }
  };

  return (
    <PublicLayout>
      <div ref={revealRef}>
        {/* Hero */}
        <section className="relative overflow-hidden py-24 md:py-28">
          <div className="absolute inset-0 gradient-hero" />
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-20 left-[20%] w-72 h-72 bg-primary/15 rounded-full blur-[120px] floating" data-parallax="0.15" />
          </div>
          <div className="container mx-auto px-4 relative z-10 text-center">
            <div className="reveal-scale inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-6">
              <Sparkles className="w-3.5 h-3.5" /> Pricing
            </div>
            <h1 className="reveal-blur font-display text-4xl md:text-6xl font-bold text-primary-foreground mb-4">
              Simple, Transparent <span className="text-shimmer">Pricing</span>
            </h1>
            <p className="reveal text-lg text-primary-foreground/60 max-w-2xl mx-auto mb-8">
              Choose the plan that fits your gym. All plans include a 14-day free trial — no credit card required.
            </p>
            <div className="reveal flex items-center justify-center gap-3">
              <span className={`text-sm font-medium ${!annual ? 'text-primary-foreground' : 'text-primary-foreground/40'}`}>Monthly</span>
              <button
                onClick={() => setAnnual(!annual)}
                className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${annual ? 'gradient-primary' : 'bg-primary-foreground/20'}`}
              >
                <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-primary-foreground shadow-md transition-transform duration-300 ${annual ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
              <span className={`text-sm font-medium ${annual ? 'text-primary-foreground' : 'text-primary-foreground/40'}`}>
                Annual <span className="text-primary text-xs font-bold ml-1">Save 17%</span>
              </span>
            </div>
          </div>
        </section>

        {/* Manage plans (master admin) */}
        {isMasterAdmin && (
          <section className="py-4 bg-muted/30 border-b border-border">
            <div className="container mx-auto px-4 max-w-5xl mx-auto flex items-center justify-between gap-4 flex-wrap">
              <span className="text-sm font-medium text-muted-foreground">Manage pricing plans</span>
              <Button onClick={openCreate} className="gradient-primary border-0 text-primary-foreground">
                <Plus className="w-4 h-4 mr-2" /> Add plan
              </Button>
            </div>
          </section>
        )}

        {/* Plans */}
        <section className="py-16 md:py-20 bg-background relative -mt-8">
          <div className="container mx-auto px-4">
            {loading ? (
              <div className="text-center text-muted-foreground py-16 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" /> Loading plans…
              </div>
            ) : error ? (
              <div className="text-center py-16">
                <p className="text-destructive mb-4">{error}</p>
                <Button variant="outline" onClick={loadPlans}>Try again</Button>
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                {(plans?.length ? plans : FALLBACK_PLANS).map((plan) => (
                  <div
                    key={plan.id}
                    className={`tilt-hover rounded-2xl p-8 border transition-all duration-500 relative ${
                      plan.is_featured
                        ? 'bg-card border-primary shadow-neon scale-[1.02]'
                        : 'bg-card border-border shadow-card hover:shadow-elevated'
                    }`}
                  >
                    {plan.is_featured && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 gradient-primary text-primary-foreground text-xs font-bold px-4 py-1 rounded-full shadow-neon">
                        Most Popular
                      </div>
                    )}
                    {isMasterAdmin && !String(plan.id).startsWith('fallback') && (
                      <div className="absolute top-4 right-4 flex gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(plan)} title="Edit">
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => { setPlanToDelete(plan); setDeleteOpen(true); }} title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                    <h3 className="font-display text-xl font-bold text-foreground pr-20">{plan.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1 mb-4">{plan.description}</p>
                    {(() => {
                      const display = getPlanDisplayPrice(plan, annual);
                      return (
                        <>
                          <div className="mb-2">
                            <span className="font-display text-4xl font-bold text-foreground">{display.mainPrice}</span>
                            {display.periodLabel && (
                              <span className="text-muted-foreground">{display.periodLabel}</span>
                            )}
                          </div>
                          {annual && display.annualAmountPaise != null && (
                            <p className="text-xs text-primary mb-6">Billed annually (save 17%)</p>
                          )}
                          {annual && display.isCustomPrice && (
                            <p className="text-xs text-muted-foreground mb-6">{plan.annual_display_alt || plan.annual_display}</p>
                          )}
                          {!annual && (plan.annual_display || plan.annual_display_alt) && (
                            <p className="text-xs text-primary mb-6">{plan.annual_display_alt ? plan.annual_display_alt : plan.annual_display}</p>
                          )}
                          {!annual && !plan.annual_display && !plan.annual_display_alt && <div className="mb-6" />}
                        </>
                      );
                    })()}
                    <ul className="space-y-3 mb-8">
                      {(plan.features || []).map((text) => (
                        <li key={text} className="flex items-start gap-2 text-sm text-foreground">
                          <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          {text}
                        </li>
                      ))}
                    </ul>
                    <Button
                      className={`w-full ${plan.is_featured ? 'gradient-primary border-0 text-primary-foreground shadow-neon' : ''}`}
                      variant={plan.is_featured ? 'default' : 'outline'}
                      disabled={payingPlanId === plan.id}
                      onClick={() => handlePlanCta(plan)}
                    >
                      {payingPlanId === plan.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          {!isAuthenticated
                            ? plan.cta_label || 'Start Free Trial'
                            : plan.amount_paise
                              ? 'Subscribe with Razorpay'
                              : 'Manage on Dashboard'}
                          <ArrowRight className="ml-2 w-4 h-4" />
                        </>
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Comparison table */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="reveal-scale text-center mb-12">
              <h2 className="font-display text-3xl font-bold text-foreground mb-4">
                Feature <span className="text-gradient">Comparison</span>
              </h2>
            </div>
            <div className="reveal-flip max-w-4xl mx-auto overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-4 px-4 font-display font-semibold text-foreground">Feature</th>
                    <th className="text-center py-4 px-4 font-display font-semibold text-foreground">Basic</th>
                    <th className="text-center py-4 px-4 font-display font-semibold text-primary">Pro</th>
                    <th className="text-center py-4 px-4 font-display font-semibold text-foreground">Enterprise</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Members', '100', '500', 'Unlimited'],
                    ['AI Diet & Workout Plans', '—', '✓', '✓'],
                    ['Payment Tracking', '✓', '✓', '✓'],
                    ['Inquiry Management', '✓', '✓', '✓'],
                    ['Analytics Dashboard', 'Basic', 'Advanced', 'Custom BI'],
                    ['Trainer Management', '—', '✓', '✓'],
                    ['Multi-Gym Support', '—', '—', '✓'],
                    ['API Access', '—', '—', '✓'],
                    ['PDF Exports', '—', '✓', '✓'],
                    ['White Labeling', '—', '—', '✓'],
                    ['Support', 'Email', 'Priority', 'Dedicated Manager'],
                    ['SLA Guarantee', '—', '—', '99.9%'],
                  ].map(([feature, basic, pro, enterprise]) => (
                    <tr key={feature} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-4 text-foreground font-medium">{feature}</td>
                      <td className="py-3 px-4 text-center text-muted-foreground">{basic}</td>
                      <td className="py-3 px-4 text-center text-foreground font-medium">{pro}</td>
                      <td className="py-3 px-4 text-center text-muted-foreground">{enterprise}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16 md:py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="reveal-blur text-center mb-12">
              <h2 className="font-display text-3xl font-bold text-foreground mb-4">
                <HelpCircle className="inline w-7 h-7 text-primary mr-2" />
                Pricing FAQ
              </h2>
            </div>
            <div className="max-w-3xl mx-auto space-y-3">
              {faqs.map((faq, i) => (
                <div key={i} className="reveal bg-card border border-border rounded-xl overflow-hidden" style={{ transitionDelay: `${i * 0.05}s` }}>
                  <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between p-5 text-left">
                    <span className="font-medium text-foreground">{faq.q}</span>
                    {openFaq === i ? <ChevronUp className="w-5 h-5 text-muted-foreground shrink-0" /> : <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0" />}
                  </button>
                  {openFaq === i && <div className="px-5 pb-5 text-sm text-muted-foreground">{faq.a}</div>}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 gradient-hero">
          <div className="container mx-auto px-4 text-center">
            <div className="reveal-zoom">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
                Ready to Transform Your Gym?
              </h2>
              <p className="text-primary-foreground/60 max-w-xl mx-auto mb-8">
                Start your 14-day free trial today. No credit card required.
              </p>
              <Button size="lg" asChild className="gradient-primary border-0 text-primary-foreground rounded-xl shadow-neon">
                <Link to="/register">Get Started Free <ArrowRight className="ml-2 w-4 h-4" /></Link>
              </Button>
            </div>
          </div>
        </section>
      </div>

      {/* Create / Edit plan dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPlan ? 'Edit plan' : 'Add plan'}</DialogTitle>
            <DialogDescription>
              {editingPlan ? 'Update pricing plan details.' : 'Create a new pricing plan shown on the public pricing page.'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Plan name *</Label>
                <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Starter Studio" />
              </div>
              <div className="space-y-2">
                <Label>Price display *</Label>
                <Input value={form.price_display} onChange={(e) => setForm((f) => ({ ...f, price_display: e.target.value }))} placeholder="e.g. ₹1,499" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Period label</Label>
                <Input value={form.period_label} onChange={(e) => setForm((f) => ({ ...f, period_label: e.target.value }))} placeholder="/month" />
              </div>
              <div className="space-y-2">
                <Label>Sort order</Label>
                <Input type="number" value={form.sort_order} onChange={(e) => setForm((f) => ({ ...f, sort_order: parseInt(e.target.value, 10) || 0 }))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Amount (paise) — for Razorpay</Label>
              <Input
                type="number"
                placeholder="e.g. 149900 for ₹1,499. Empty = Talk to sales"
                value={form.amount_paise === '' ? '' : form.amount_paise}
                onChange={(e) => setForm((f) => ({ ...f, amount_paise: e.target.value === '' ? '' : parseInt(e.target.value, 10) || 0 }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Annual display</Label>
              <Input value={form.annual_display} onChange={(e) => setForm((f) => ({ ...f, annual_display: e.target.value }))} placeholder="e.g. ₹14,990/year (save 17%)" />
            </div>
            <div className="space-y-2">
              <Label>Annual display (alt)</Label>
              <Input value={form.annual_display_alt} onChange={(e) => setForm((f) => ({ ...f, annual_display_alt: e.target.value }))} placeholder="e.g. Billed annually as ₹14,990" />
            </div>
            <div className="space-y-2">
              <Label>Description *</Label>
              <Input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Short description for the plan" />
            </div>
            <div className="space-y-2">
              <Label>Features * (one per line)</Label>
              <Textarea
                value={Array.isArray(form.features) ? form.features.join('\n') : form.features}
                onChange={(e) => setForm((f) => ({ ...f, features: e.target.value }))}
                placeholder="Up to 150 active members&#10;Payment tracking&#10;Email support"
                rows={5}
                className="resize-none"
              />
            </div>
            <div className="space-y-2">
              <Label>CTA button label</Label>
              <Input value={form.cta_label} onChange={(e) => setForm((f) => ({ ...f, cta_label: e.target.value }))} placeholder="e.g. Start Free Trial" />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-4">
              <Label htmlFor="featured">Mark as featured (Most Popular)</Label>
              <Switch id="featured" checked={form.is_featured} onCheckedChange={(v) => setForm((f) => ({ ...f, is_featured: v }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : editingPlan ? 'Save changes' : 'Create plan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={deleteOpen} onOpenChange={(open) => { setDeleteOpen(open); if (!open) setPlanToDelete(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete plan</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{planToDelete?.name}&quot;? This will remove it from the public pricing page.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Trash2 className="w-4 h-4 mr-2" /> Delete</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PublicLayout>
  );
}
