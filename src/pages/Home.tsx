import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import PublicLayout from '@/components/PublicLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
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
  Star,
  ChevronRight,
  Play,
  CheckCircle2,
  TrendingUp,
  Heart,
} from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'AI Diet & Workout Plans',
    description: 'Personalized plans generated using advanced AI based on member stats and goals.',
    color: 'from-primary to-emerald-400',
  },
  {
    icon: Users,
    title: 'Member Management',
    description: 'Complete member lifecycle management with attendance, progress tracking, and alerts.',
    color: 'from-secondary to-blue-400',
  },
  {
    icon: CreditCard,
    title: 'Payment & Billing',
    description: 'Seamless payment tracking, membership renewals, and revenue analytics.',
    color: 'from-amber-500 to-orange-400',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description: 'Real-time insights into gym performance, member growth, and revenue trends.',
    color: 'from-purple-500 to-pink-400',
  },
  {
    icon: Shield,
    title: 'Multi-Tenant Security',
    description: 'Isolated data per gym with role-based access for admins, trainers, and members.',
    color: 'from-cyan-500 to-teal-400',
  },
  {
    icon: Sparkles,
    title: 'Inquiry Management',
    description: 'Capture leads, track follow-ups, and convert inquiries into memberships.',
    color: 'from-rose-500 to-red-400',
  },
];

const steps = [
  { icon: Target, step: '01', title: 'Register Your Gym', description: 'Sign up and configure your gym profile in minutes.' },
  { icon: Users, step: '02', title: 'Add Members', description: 'Onboard members with health stats and assign trainers.' },
  { icon: Brain, step: '03', title: 'Generate AI Plans', description: 'AI creates personalized diet and workout plans instantly.' },
  { icon: Zap, step: '04', title: 'Track & Grow', description: 'Monitor progress, manage payments, and scale your business.' },
];

const testimonials = [
  {
    name: 'Rajesh Kumar',
    role: 'Gym Owner, PowerFit',
    text: 'FitGenius transformed how I manage my gym. The AI plans are a game-changer — members love the personalized experience!',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face',
  },
  {
    name: 'Priya Sharma',
    role: 'Fitness Trainer',
    text: 'I can now focus on training while FitGenius handles everything from diet plans to payment tracking. Absolutely brilliant!',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&crop=face',
  },
  {
    name: 'Arjun Patel',
    role: 'Gym Chain Manager',
    text: 'Managing 5 gym locations from one dashboard is incredible. The analytics help me make data-driven decisions every day.',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face',
  },
];

const stats = [
  { value: '500+', label: 'Gyms Onboarded', icon: Dumbbell },
  { value: '50K+', label: 'Active Members', icon: Users },
  { value: '1M+', label: 'AI Plans Generated', icon: Brain },
  { value: '99.9%', label: 'Uptime', icon: TrendingUp },
];

export default function Home() {
  const revealRef = useScrollReveal();

  return (
    <PublicLayout>
      <div ref={revealRef}>
        {/* ───── HERO ───── */}
        <section className="relative overflow-hidden min-h-[100vh] flex items-center">
          {/* Background */}
          <div className="absolute inset-0">
            <div className="absolute inset-0 gradient-hero" />
            <img
              src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1920&q=80"
              alt="Modern gym interior"
              className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity"
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />
          </div>

          {/* Animated orbs */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-20 left-[10%] w-72 h-72 bg-primary/20 rounded-full blur-[120px] floating" />
            <div className="absolute bottom-20 right-[10%] w-96 h-96 bg-secondary/15 rounded-full blur-[140px] floating-delayed" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[200px] floating-slow" />
            {/* Orbiting dot */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-primary/60" style={{ animation: 'orbit 12s linear infinite' }} />
          </div>

          <div className="container mx-auto px-4 py-32 md:py-40 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              {/* Badge */}
              <div
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium mb-8"
                style={{ animation: 'reveal-up 0.8s ease-out 0.2s both' }}
              >
                <Sparkles className="w-4 h-4" />
                AI-Powered Gym Management Platform
                <ChevronRight className="w-3 h-3" />
              </div>

              {/* Heading */}
              <h1
                className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-primary-foreground mb-8 leading-[0.95] tracking-tight"
                style={{ animation: 'reveal-up 0.8s ease-out 0.4s both' }}
              >
                Transform Your
                <br />
                Gym with{' '}
                <span className="text-gradient-neon relative">
                  AI Power
                  <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 8" fill="none">
                    <path d="M2 6C50 2 150 2 198 6" stroke="hsl(152 60% 50%)" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                </span>
              </h1>

              {/* Subtitle */}
              <p
                className="text-lg md:text-xl text-primary-foreground/60 mb-12 max-w-2xl mx-auto leading-relaxed"
                style={{ animation: 'reveal-up 0.8s ease-out 0.6s both' }}
              >
                The all-in-one SaaS platform for gym owners. Manage members, generate AI-powered
                diet & workout plans, track payments, and grow your fitness business.
              </p>

              {/* CTA buttons */}
              <div
                className="flex flex-col sm:flex-row gap-4 justify-center items-center"
                style={{ animation: 'reveal-up 0.8s ease-out 0.8s both' }}
              >
                <Button
                  size="lg"
                  asChild
                  className="gradient-primary border-0 text-primary-foreground text-base px-8 py-6 text-lg rounded-xl shadow-neon hover:scale-105 transition-transform duration-300"
                >
                  <Link to="/register">
                    Start Free Trial
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className="border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10 text-base px-8 py-6 text-lg rounded-xl backdrop-blur-sm"
                >
                  <Link to="/about" className="flex items-center gap-2">
                    <Play className="w-4 h-4" />
                    Watch Demo
                  </Link>
                </Button>
              </div>

              {/* Trust badges */}
              <div
                className="mt-16 flex flex-wrap justify-center gap-8 text-primary-foreground/30 text-sm"
                style={{ animation: 'reveal-up 0.8s ease-out 1s both' }}
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary/60" />
                  No credit card required
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary/60" />
                  14-day free trial
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary/60" />
                  Cancel anytime
                </span>
              </div>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-primary-foreground/30" style={{ animation: 'reveal-up 0.8s ease-out 1.2s both' }}>
            <span className="text-xs tracking-widest uppercase">Scroll</span>
            <div className="w-5 h-8 rounded-full border border-primary-foreground/20 flex justify-center pt-1.5">
              <div className="w-1 h-2 rounded-full bg-primary/60 animate-bounce" />
            </div>
          </div>
        </section>

        {/* ───── STATS BAR ───── */}
        <section className="relative -mt-16 z-20">
          <div className="container mx-auto px-4">
            <div className="reveal glass-card rounded-2xl p-8 grid grid-cols-2 md:grid-cols-4 gap-6">
              {stats.map((s, i) => (
                <div key={s.label} className="text-center" style={{ animationDelay: `${i * 0.1}s` }}>
                  <s.icon className="w-6 h-6 text-primary mx-auto mb-2" />
                  <div className="font-display text-3xl md:text-4xl font-bold text-foreground">{s.value}</div>
                  <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───── FEATURES ───── */}
        <section className="py-24 md:py-32 bg-background relative overflow-hidden">
          <div className="absolute inset-0 mesh-gradient opacity-50" />
          <div className="container mx-auto px-4 relative">
            <div className="reveal text-center mb-20">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-4">
                Features
              </span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                Everything You Need to Run
                <br />
                a <span className="text-gradient">Modern Gym</span>
              </h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                From AI-generated plans to payment tracking, FitGenius covers every aspect of gym management.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((f, i) => (
                <div
                  key={f.title}
                  className="reveal group relative p-7 rounded-2xl bg-card border border-border shadow-card hover:shadow-elevated transition-all duration-500 hover:-translate-y-2 overflow-hidden"
                  style={{ transitionDelay: `${i * 0.08}s` }}
                >
                  {/* Hover gradient overlay */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${f.color} opacity-0 group-hover:opacity-[0.04] transition-opacity duration-500`} />
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <f.icon className="w-7 h-7 text-primary-foreground" />
                  </div>
                  <h3 className="font-display text-xl font-semibold text-foreground mb-3">{f.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{f.description}</p>
                  <ArrowRight className="w-4 h-4 text-muted-foreground/0 group-hover:text-primary mt-4 transition-all duration-300 group-hover:translate-x-1" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───── GYM SHOWCASE ───── */}
        <section className="py-24 md:py-32 gradient-hero relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary/10 rounded-full blur-[150px]" />
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="reveal-left">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-6">
                  Why FitGenius
                </span>
                <h2 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-6 leading-tight">
                  Built for
                  <br />
                  <span className="text-gradient-neon">Modern Gyms</span>
                </h2>
                <p className="text-primary-foreground/60 text-lg mb-8 leading-relaxed">
                  Whether you run a single studio or a chain of fitness centers, FitGenius scales with your ambition. Our AI understands each member's unique body and goals.
                </p>
                <div className="space-y-4 mb-8">
                  {['Multi-location management from one dashboard', 'AI generates plans in under 10 seconds', 'Real-time revenue & member analytics', 'Automated membership renewal reminders'].map((item) => (
                    <div key={item} className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                      <span className="text-primary-foreground/70 text-sm">{item}</span>
                    </div>
                  ))}
                </div>
                <Button size="lg" asChild className="gradient-primary border-0 text-primary-foreground rounded-xl">
                  <Link to="/register">
                    Get Started Free
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
              </div>
              <div className="reveal-right relative">
                <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800&q=80"
                    alt="Gym workout area with modern equipment"
                    className="w-full h-[500px] object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  {/* Floating stat card */}
                  <div className="absolute bottom-6 left-6 glass-dark rounded-xl p-4 border border-primary-foreground/10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-primary-foreground" />
                      </div>
                      <div>
                        <div className="text-primary-foreground text-sm font-semibold">Revenue Growth</div>
                        <div className="text-primary text-xl font-bold">+147%</div>
                      </div>
                    </div>
                  </div>
                  {/* Floating member card */}
                  <div className="absolute top-6 right-6 glass-dark rounded-xl p-4 border border-primary-foreground/10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-secondary/20 flex items-center justify-center">
                        <Users className="w-5 h-5 text-secondary" />
                      </div>
                      <div>
                        <div className="text-primary-foreground text-sm font-semibold">New Members</div>
                        <div className="text-secondary text-xl font-bold">+89</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ───── HOW IT WORKS ───── */}
        <section className="py-24 md:py-32 bg-background relative">
          <div className="container mx-auto px-4">
            <div className="reveal text-center mb-20">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-4">
                How It Works
              </span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                Get Started in <span className="text-gradient">4 Simple Steps</span>
              </h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
              {/* Connecting line */}
              <div className="hidden lg:block absolute top-[60px] left-[12%] right-[12%] h-[2px] bg-gradient-to-r from-primary/30 via-primary/60 to-primary/30" />
              {steps.map((s, i) => (
                <div key={s.step} className="reveal text-center relative" style={{ transitionDelay: `${i * 0.15}s` }}>
                  <div className="relative inline-flex mb-6">
                    <div className="w-20 h-20 rounded-2xl bg-card border-2 border-primary/20 flex items-center justify-center mx-auto shadow-card hover:shadow-neon transition-shadow duration-500 hover:border-primary/50">
                      <s.icon className="w-8 h-8 text-primary" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground shadow-lg">
                      {s.step}
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-foreground mb-2">{s.title}</h3>
                  <p className="text-muted-foreground text-sm">{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───── GYM IMAGES GRID ───── */}
        <section className="py-24 md:py-32 bg-muted/30 relative overflow-hidden">
          <div className="container mx-auto px-4">
            <div className="reveal text-center mb-16">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-4">
                Powered by FitGenius
              </span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                Empowering <span className="text-gradient">Fitness Everywhere</span>
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { src: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400&q=80', alt: 'Weight training' },
                { src: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=400&q=80', alt: 'Gym equipment' },
                { src: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=400&q=80', alt: 'Cardio workout' },
                { src: 'https://images.unsplash.com/photo-1558611848-73f7eb4001a1?w=400&q=80', alt: 'Fitness training' },
                { src: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=400&q=80', alt: 'Muscle building' },
                { src: 'https://images.unsplash.com/photo-1576678927484-cc907957088c?w=400&q=80', alt: 'Personal training' },
                { src: 'https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=400&q=80', alt: 'Gym class' },
                { src: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&q=80', alt: 'Stretching exercise' },
              ].map((img, i) => (
                <div
                  key={img.alt}
                  className={`reveal group relative overflow-hidden rounded-2xl ${i === 0 || i === 5 ? 'row-span-2' : ''}`}
                  style={{ transitionDelay: `${i * 0.08}s` }}
                >
                  <img
                    src={img.src}
                    alt={img.alt}
                    className={`w-full object-cover group-hover:scale-110 transition-transform duration-700 ${i === 0 || i === 5 ? 'h-full' : 'h-48 md:h-56'}`}
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute bottom-3 left-3 text-primary-foreground text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {img.alt}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───── TESTIMONIALS ───── */}
        <section className="py-24 md:py-32 bg-background relative">
          <div className="absolute inset-0 mesh-gradient opacity-30" />
          <div className="container mx-auto px-4 relative">
            <div className="reveal text-center mb-16">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-4">
                <Heart className="w-3 h-3" />
                Testimonials
              </span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                Loved by <span className="text-gradient">Gym Owners</span>
              </h2>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {testimonials.map((t, i) => (
                <div
                  key={t.name}
                  className="reveal group p-8 rounded-2xl bg-card border border-border shadow-card hover:shadow-elevated transition-all duration-500 hover:-translate-y-2"
                  style={{ transitionDelay: `${i * 0.12}s` }}
                >
                  <div className="flex gap-1 mb-6">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} className="w-5 h-5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-foreground/80 mb-8 leading-relaxed italic">"{t.text}"</p>
                  <div className="flex items-center gap-4">
                    <img
                      src={t.image}
                      alt={t.name}
                      className="w-12 h-12 rounded-full object-cover ring-2 ring-primary/20"
                      loading="lazy"
                    />
                    <div>
                      <div className="font-semibold text-foreground text-sm">{t.name}</div>
                      <div className="text-muted-foreground text-xs">{t.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───── AI SHOWCASE ───── */}
        <section className="py-24 md:py-32 gradient-hero relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 right-0 w-80 h-80 bg-primary/10 rounded-full blur-[150px]" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/10 rounded-full blur-[120px]" />
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="reveal-right order-2 lg:order-1">
                <div className="relative">
                  <img
                    src="https://images.unsplash.com/photo-1550345332-09e3ac987658?w=800&q=80"
                    alt="AI-powered fitness planning"
                    className="rounded-2xl shadow-2xl w-full h-[480px] object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-black/40 to-transparent" />
                  {/* AI Plan preview card */}
                  <div className="absolute bottom-6 left-6 right-6 glass-dark rounded-xl p-5 border border-primary-foreground/10">
                    <div className="flex items-center gap-2 mb-3">
                      <Brain className="w-5 h-5 text-primary" />
                      <span className="text-primary-foreground text-sm font-semibold">AI-Generated Plan</span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="bg-primary/10 rounded-lg p-2">
                        <div className="text-primary text-lg font-bold">2,400</div>
                        <div className="text-primary-foreground/50 text-[10px]">Calories/Day</div>
                      </div>
                      <div className="bg-secondary/10 rounded-lg p-2">
                        <div className="text-secondary text-lg font-bold">5 Days</div>
                        <div className="text-primary-foreground/50 text-[10px]">Workout/Week</div>
                      </div>
                      <div className="bg-amber-500/10 rounded-lg p-2">
                        <div className="text-amber-400 text-lg font-bold">12 Wks</div>
                        <div className="text-primary-foreground/50 text-[10px]">Program</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="reveal-left order-1 lg:order-2">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-6">
                  <Brain className="w-3 h-3" />
                  AI Technology
                </span>
                <h2 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-6 leading-tight">
                  Intelligent Plans,
                  <br />
                  <span className="text-gradient-neon">Real Results</span>
                </h2>
                <p className="text-primary-foreground/60 text-lg mb-8 leading-relaxed">
                  Our AI analyzes each member's body metrics, fitness goals, and dietary preferences to create 
                  scientifically-backed workout routines and nutrition plans.
                </p>
                <div className="space-y-4">
                  {['BMI & BMR calculated using Mifflin-St Jeor formula', '7-day personalized diet plans (Veg & Non-Veg)', 'Progressive workout routines with proper periodization', 'Supplement recommendations based on goals'].map((item) => (
                    <div key={item} className="flex items-start gap-3">
                      <Sparkles className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-primary-foreground/70 text-sm">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ───── FINAL CTA ───── */}
        <section className="py-24 md:py-32 bg-background relative overflow-hidden">
          <div className="absolute inset-0 mesh-gradient opacity-40" />
          <div className="container mx-auto px-4 text-center relative z-10">
            <div className="reveal max-w-3xl mx-auto">
              <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-8 shadow-neon">
                <Dumbbell className="w-10 h-10 text-primary-foreground" />
              </div>
              <h2 className="font-display text-4xl md:text-6xl font-bold text-foreground mb-6">
                Ready to Transform
                <br />
                Your <span className="text-gradient-neon">Gym?</span>
              </h2>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-10">
                Join hundreds of gym owners already using FitGenius to grow their business with AI.
                Start your free trial today — no credit card required.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  size="lg"
                  asChild
                  className="gradient-primary border-0 text-primary-foreground text-lg px-10 py-6 rounded-xl shadow-neon hover:scale-105 transition-transform duration-300"
                >
                  <Link to="/register">
                    Start Free Trial
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className="text-lg px-10 py-6 rounded-xl"
                >
                  <Link to="/contact">Talk to Sales</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
