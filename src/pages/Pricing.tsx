import { Link } from 'react-router-dom';
import PublicLayout from '@/components/PublicLayout';
import { Button } from '@/components/ui/button';
import { Check, ArrowRight } from 'lucide-react';

const plans = [
  {
    name: 'Basic',
    price: '₹999',
    period: '/month',
    description: 'Perfect for small gyms getting started',
    features: ['Up to 100 members', 'Basic analytics', 'Payment tracking', 'Inquiry management', 'Email support'],
    cta: 'Start Free Trial',
    featured: false,
  },
  {
    name: 'Pro',
    price: '₹2,499',
    period: '/month',
    description: 'Best for growing gyms with AI needs',
    features: ['Up to 500 members', 'AI diet & workout plans', 'Advanced analytics', 'Trainer management', 'Multiple membership plans', 'Priority support', 'PDF exports'],
    cta: 'Start Free Trial',
    featured: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'For gym chains and franchises',
    features: ['Unlimited members', 'Multi-gym management', 'Custom AI models', 'API access', 'White labeling', 'Dedicated account manager', 'SLA guarantee'],
    cta: 'Contact Sales',
    featured: false,
  },
];

export default function Pricing() {
  return (
    <PublicLayout>
      <section className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
              Simple, Transparent <span className="text-gradient">Pricing</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Choose the plan that fits your gym. All plans include a 14-day free trial.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {plans.map((plan, i) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-8 border transition-all duration-300 animate-fade-in ${
                  plan.featured
                    ? 'bg-card border-primary shadow-elevated scale-[1.02] relative'
                    : 'bg-card border-border shadow-card hover:shadow-elevated'
                }`}
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                {plan.featured && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 gradient-primary text-primary-foreground text-xs font-bold px-4 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                <h3 className="font-display text-xl font-bold text-foreground">{plan.name}</h3>
                <p className="text-sm text-muted-foreground mt-1 mb-4">{plan.description}</p>
                <div className="mb-6">
                  <span className="font-display text-4xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-foreground">
                      <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  className={`w-full ${plan.featured ? 'gradient-primary border-0 text-primary-foreground' : ''}`}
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
    </PublicLayout>
  );
}
