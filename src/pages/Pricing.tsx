import { Link } from 'react-router-dom';
import PublicLayout from '@/components/PublicLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { Button } from '@/components/ui/button';
import { Check, X, ArrowRight, Sparkles, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

const plans = [
  {
    name: 'Basic',
    price: '₹999',
    period: '/month',
    annual: '₹9,990/year (save 17%)',
    description: 'Perfect for small gyms getting started with digital management.',
    features: [
      { text: 'Up to 100 members', included: true },
      { text: 'Basic analytics dashboard', included: true },
      { text: 'Payment tracking', included: true },
      { text: 'Inquiry management', included: true },
      { text: 'Email support', included: true },
      { text: 'AI diet & workout plans', included: false },
      { text: 'Trainer management', included: false },
      { text: 'Multi-gym support', included: false },
      { text: 'API access', included: false },
    ],
    cta: 'Start Free Trial',
    featured: false,
  },
  {
    name: 'Pro',
    price: '₹2,499',
    period: '/month',
    annual: '₹24,990/year (save 17%)',
    description: 'Best for growing gyms that want AI-powered member experiences.',
    features: [
      { text: 'Up to 500 members', included: true },
      { text: 'Advanced analytics & reports', included: true },
      { text: 'Payment tracking & invoicing', included: true },
      { text: 'Inquiry management + auto follow-up', included: true },
      { text: 'Priority email & chat support', included: true },
      { text: 'AI diet & workout plans', included: true },
      { text: 'Trainer management', included: true },
      { text: 'Multi-gym support', included: false },
      { text: 'API access', included: false },
    ],
    cta: 'Start Free Trial',
    featured: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    annual: 'Contact for volume pricing',
    description: 'For gym chains and franchises that need complete control.',
    features: [
      { text: 'Unlimited members', included: true },
      { text: 'Custom analytics & BI dashboards', included: true },
      { text: 'Full payment & billing suite', included: true },
      { text: 'Advanced CRM & lead scoring', included: true },
      { text: 'Dedicated account manager', included: true },
      { text: 'Custom AI models', included: true },
      { text: 'Unlimited trainers', included: true },
      { text: 'Multi-gym management', included: true },
      { text: 'Full API access & webhooks', included: true },
    ],
    cta: 'Contact Sales',
    featured: false,
  },
];

const faqs = [
  { q: 'Can I switch plans later?', a: 'Yes! Upgrades take effect immediately, and downgrades apply at your next billing cycle. No penalties for switching.' },
  { q: 'What happens after the 14-day trial?', a: 'You\'ll be prompted to choose a plan. No automatic charges — you won\'t be billed without explicitly subscribing.' },
  { q: 'Do you offer discounts for annual billing?', a: 'Yes, annual billing saves you 17% compared to monthly billing across all plans.' },
  { q: 'Is there a setup fee?', a: 'No. All plans are completely free to set up. You only pay the monthly or annual subscription fee.' },
  { q: 'Can I get a refund?', a: 'We offer a 7-day refund policy from the date of purchase if you haven\'t had significant usage.' },
  { q: 'What payment methods do you accept?', a: 'We accept UPI, credit/debit cards, net banking, and wire transfers for Enterprise plans.' },
];

export default function Pricing() {
  const revealRef = useScrollReveal();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [annual, setAnnual] = useState(false);

  return (
    <PublicLayout>
      <div ref={revealRef}>
        {/* Hero */}
        <section className="relative overflow-hidden py-24 md:py-28">
          <div className="absolute inset-0 gradient-hero" />
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-20 left-[20%] w-72 h-72 bg-primary/15 rounded-full blur-[120px] floating" />
          </div>
          <div className="container mx-auto px-4 relative z-10 text-center">
            <div className="reveal inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-6">
              <Sparkles className="w-3.5 h-3.5" /> Pricing
            </div>
            <h1 className="reveal font-display text-4xl md:text-6xl font-bold text-primary-foreground mb-4">
              Simple, Transparent <span className="text-gradient-neon">Pricing</span>
            </h1>
            <p className="reveal text-lg text-primary-foreground/60 max-w-2xl mx-auto mb-8">
              Choose the plan that fits your gym. All plans include a 14-day free trial — no credit card required.
            </p>
            {/* Billing toggle */}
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

        {/* Plans */}
        <section className="py-16 md:py-20 bg-background relative -mt-8">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {plans.map((plan, i) => (
                <div
                  key={plan.name}
                  className={`reveal rounded-2xl p-8 border transition-all duration-500 ${
                    plan.featured
                      ? 'bg-card border-primary shadow-neon scale-[1.02] relative'
                      : 'bg-card border-border shadow-card hover:shadow-elevated hover:-translate-y-1'
                  }`}
                  style={{ transitionDelay: `${i * 0.1}s` }}
                >
                  {plan.featured && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 gradient-primary text-primary-foreground text-xs font-bold px-4 py-1 rounded-full shadow-neon">
                      Most Popular
                    </div>
                  )}
                  <h3 className="font-display text-xl font-bold text-foreground">{plan.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1 mb-4">{plan.description}</p>
                  <div className="mb-2">
                    <span className="font-display text-4xl font-bold text-foreground">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                  <p className="text-xs text-primary mb-6">{plan.annual}</p>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((f) => (
                      <li key={f.text} className={`flex items-start gap-2 text-sm ${f.included ? 'text-foreground' : 'text-muted-foreground/50'}`}>
                        {f.included ? (
                          <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        ) : (
                          <X className="w-4 h-4 text-muted-foreground/30 shrink-0 mt-0.5" />
                        )}
                        {f.text}
                      </li>
                    ))}
                  </ul>
                  <Button
                    asChild
                    className={`w-full ${plan.featured ? 'gradient-primary border-0 text-primary-foreground shadow-neon' : ''}`}
                    variant={plan.featured ? 'default' : 'outline'}
                  >
                    <Link to="/register">
                      {plan.cta}
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Comparison table */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="reveal text-center mb-12">
              <h2 className="font-display text-3xl font-bold text-foreground mb-4">
                Feature <span className="text-gradient">Comparison</span>
              </h2>
            </div>
            <div className="reveal max-w-4xl mx-auto overflow-x-auto">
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
            <div className="reveal text-center mb-12">
              <h2 className="font-display text-3xl font-bold text-foreground mb-4">
                <HelpCircle className="inline w-7 h-7 text-primary mr-2" />
                Pricing FAQ
              </h2>
            </div>
            <div className="max-w-3xl mx-auto space-y-3">
              {faqs.map((faq, i) => (
                <div key={i} className="reveal bg-card border border-border rounded-xl overflow-hidden">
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
          <div className="container mx-auto px-4 text-center reveal">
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
        </section>
      </div>
    </PublicLayout>
  );
}
