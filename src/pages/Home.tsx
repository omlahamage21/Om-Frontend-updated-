import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import PublicLayout from '@/components/PublicLayout';
import {
  Dumbbell,
  Brain,
  Users,
  CreditCard,
  BarChart3,
  Shield,
  ArrowRight,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'AI Diet & Workout Plans',
    description: 'Personalized plans generated using advanced AI based on member stats and goals.',
  },
  {
    icon: Users,
    title: 'Member Management',
    description: 'Complete member lifecycle management with attendance, progress tracking, and alerts.',
  },
  {
    icon: CreditCard,
    title: 'Payment & Billing',
    description: 'Seamless payment tracking, membership renewals, and revenue analytics.',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description: 'Real-time insights into gym performance, member growth, and revenue trends.',
  },
  {
    icon: Shield,
    title: 'Multi-Tenant Security',
    description: 'Isolated data per gym with role-based access for admins, trainers, and members.',
  },
  {
    icon: Sparkles,
    title: 'Inquiry Management',
    description: 'Capture leads, track follow-ups, and convert inquiries into memberships.',
  },
];

const steps = [
  { icon: Target, step: '01', title: 'Register Your Gym', description: 'Sign up and configure your gym profile in minutes.' },
  { icon: Users, step: '02', title: 'Add Members', description: 'Onboard members with health stats and assign trainers.' },
  { icon: Brain, step: '03', title: 'Generate AI Plans', description: 'AI creates personalized diet and workout plans instantly.' },
  { icon: Zap, step: '04', title: 'Track & Grow', description: 'Monitor progress, manage payments, and scale your business.' },
];

export default function Home() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/30 rounded-full blur-[100px]" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-[120px]" />
        </div>
        <div className="container mx-auto px-4 py-24 md:py-36 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6 animate-fade-in">
              <Sparkles className="w-4 h-4" />
              AI-Powered Gym Management
            </div>
            <h1 className="font-display text-4xl md:text-6xl font-bold text-primary-foreground mb-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
              Transform Your Gym with{' '}
              <span className="text-gradient">Intelligent AI</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/70 mb-10 max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: '0.2s' }}>
              The all-in-one SaaS platform for gym owners. Manage members, generate AI-powered diet & workout plans, track payments, and grow your fitness business.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <Button size="lg" asChild className="gradient-primary border-0 text-primary-foreground text-base px-8 animate-pulse-glow">
                <Link to="/register">
                  Start Free Trial
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10 text-base px-8">
                <Link to="/about">Learn More</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Everything You Need to Run a Modern Gym
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              From AI-generated plans to payment tracking, FitGenius covers every aspect of gym management.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div
                key={f.title}
                className="p-6 rounded-xl bg-card border border-border shadow-card hover:shadow-elevated transition-all duration-300 hover:-translate-y-1 animate-fade-in"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-4">
                  <f.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 md:py-28 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-muted-foreground text-lg">Get started in 4 simple steps</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((s, i) => (
              <div key={s.step} className="text-center animate-fade-in" style={{ animationDelay: `${i * 0.15}s` }}>
                <div className="w-16 h-16 rounded-2xl bg-accent border border-primary/20 flex items-center justify-center mx-auto mb-4">
                  <s.icon className="w-7 h-7 text-primary" />
                </div>
                <span className="text-xs font-bold text-primary tracking-widest">{s.step}</span>
                <h3 className="font-display text-lg font-semibold text-foreground mt-2 mb-2">{s.title}</h3>
                <p className="text-muted-foreground text-sm">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 md:py-28 gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/40 rounded-full blur-[150px]" />
        </div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <Dumbbell className="w-12 h-12 text-primary mx-auto mb-6" />
          <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
            Ready to Transform Your Gym?
          </h2>
          <p className="text-primary-foreground/70 text-lg max-w-xl mx-auto mb-8">
            Join hundreds of gym owners already using FitGenius to grow their business with AI.
          </p>
          <Button size="lg" asChild className="gradient-primary border-0 text-primary-foreground text-base px-8">
            <Link to="/register">
              Start Free Trial
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </Button>
        </div>
      </section>
    </PublicLayout>
  );
}
