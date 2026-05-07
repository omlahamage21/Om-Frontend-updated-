import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import PublicLayout from '@/components/PublicLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { useLoaderComplete } from '@/contexts/LoaderContext';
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
  CheckCircle2,
  Heart,
  Building2,
  MapPin,
  BadgeCheck,
  Clock3,
  ChevronLeft,
  Quote,
  Lock,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { testimonialService, homeService, type Testimonial, type HomeOverviewResponse } from '@/services/endpoints';
import { services } from '@/data/services';
import ServiceModal from '@/components/ServiceModal';
import ServiceCard from '@/components/ServiceCard';

type HomeTestimonial = {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
  image: string;
};

type OverviewData = {
  stats: {
    gyms_onboarded: number;
    active_members: number;
    ai_plans_generated: number;
  };
  coverage: {
    cities_count: number;
  };
  verified_gyms?: Array<{
    id: string;
    name: string;
    city?: string | null;
    address?: string | null;
    logo_url?: string | null;
    member_count?: number;
    verified_at?: string | null;
  }>;
  partners?: Array<{
    id: string;
    name: string;
    city?: string;
    address?: string;
    logo_url?: string | null;
    member_count?: number;
  }>;
};

const FALLBACK_TESTIMONIALS: HomeTestimonial[] = [
  {
    id: '1',
    name: 'Alex Johnson',
    role: 'Gym Owner',
    text: 'GymPoint has transformed how we manage our gym operations. The AI plans are a game-changer for member engagement.',
    rating: 5,
    image: '',
  },
];



const featureIcons = [Brain, Users, CreditCard, BarChart3, Shield, Sparkles];
const featureColors = ['from-emerald-400 to-green-300', 'from-sky-400 to-blue-300', 'from-orange-400 to-amber-300', 'from-violet-400 to-purple-300', 'from-teal-400 to-cyan-300', 'from-rose-400 to-red-300'];

const steps = [
  { icon: Target, step: '01', title: 'Register Your Gym', description: 'Create your account and configure your fitness business profile.' },
  { icon: Users, step: '02', title: 'Onboard Members', description: 'Capture member information, trainer mapping, and engagement details.' },
  { icon: Brain, step: '03', title: 'Generate AI Plans', description: 'Create plans instantly for each member based on real training goals.' },
  { icon: Zap, step: '04', title: 'Operate & Scale', description: 'Track growth, renewals, and performance in one streamlined system.' },
];

const poweredByCards = [
  {
    icon: Shield,
    title: 'Secure By Design',
    description: 'JWT auth, role controls, and tenant-safe architecture for professional operations.',
  },
  {
    icon: Brain,
    title: 'AI-Ready Workflows',
    description: 'AI plans are integrated directly into member management and trainer workflows.',
  },
  {
    icon: BarChart3,
    title: 'Decision-Focused Analytics',
    description: 'Understand growth, member engagement, and service quality using live platform data.',
  },
  {
    icon: Users,
    title: 'Human-Centered Support',
    description: 'Structured support ticketing and response workflows keep teams and members aligned.',
  },
];

function formatCompactNumber(value: number) {
  return new Intl.NumberFormat('en-IN', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(Math.max(0, value || 0));
}

function getInitial(name: string) {
  const trimmed = (name || '').trim();
  return trimmed ? trimmed[0].toUpperCase() : 'G';
}

export default function Home() {
  const revealRef = useScrollReveal();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const loaderComplete = useLoaderComplete();
  const [heroAnimate, setHeroAnimate] = useState(false);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [testimonials, setTestimonials] = useState<{ id?: string; name: string; role: string; text: string; rating: number; image: string }[]>(FALLBACK_TESTIMONIALS);
  const [selectedService, setSelectedService] = useState<unknown>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (!loaderComplete) return;
    const id = requestAnimationFrame(() => setHeroAnimate(true));
    return () => cancelAnimationFrame(id);
  }, [loaderComplete]);

  useEffect(() => {
    let mounted = true;
    homeService
      .getPublicOverview()
      .then((res) => {
        if (!mounted) return;
        // Backend returns `verified_gyms`; UI uses `partners` for the Trusted Partners section.
        const data = res.data as OverviewData;
        const verified = Array.isArray(data.verified_gyms) ? data.verified_gyms : [];
        setOverview({
          ...data,
          partners: (data.partners && data.partners.length > 0)
            ? data.partners
            : verified,
        });
      })
      .catch(() => {
        if (!mounted) return;
        setOverview(null);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    testimonialService
      .getPublic()
      .then((res) => {
        if (!mounted) return;
        const data = Array.isArray(res.data) ? res.data : [];
        const normalized = data
          .filter((t: Testimonial) => Boolean(t?.name && t?.text))
          .map((t: Testimonial) => ({
            id: t.id,
            name: t.name,
            role: t.role ?? '',
            text: t.text,
            rating: Math.min(5, Math.max(1, Number(t.rating) || 5)),
            image: t.image ?? '',
          }));
        setTestimonials(normalized);
      })
      .catch(() => {
        if (!mounted) return;
        setTestimonials([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Derived data from overview
  const stats = useMemo(
    () => [
      {
        icon: Building2,
        label: 'Verified Gyms',
        value: formatCompactNumber(overview?.stats.gyms_onboarded ?? 0),
        rawValue: overview?.stats.gyms_onboarded,
      },
      {
        icon: Users,
        label: 'Active Members',
        value: formatCompactNumber(overview?.stats.active_members ?? 0),
        rawValue: overview?.stats.active_members,
      },
      {
        icon: Brain,
        label: 'AI Plans',
        value: formatCompactNumber(overview?.stats.ai_plans_generated ?? 0),
        rawValue: overview?.stats.ai_plans_generated,
      },
      {
        icon: MapPin,
        label: 'Cities',
        value: formatCompactNumber(overview?.coverage.cities_count ?? 0),
        rawValue: overview?.coverage.cities_count,
      },
    ],
    [overview]
  );

  const visiblePartners = useMemo(
    () => overview?.partners ?? [],
    [overview]
  );

  const marqueePartners = useMemo(
    () => (visiblePartners.length === 0 ? visiblePartners : [...visiblePartners, ...visiblePartners]),
    [visiblePartners]
  );

  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  const openService = (serviceData: unknown) => {
    setSelectedService(serviceData);
    setIsModalOpen(true);
  };

  return (
    <PublicLayout>
      <div ref={revealRef}>
        {/* HERO */}
        <section className="relative overflow-hidden min-h-[100vh] flex items-center">
          <div className="absolute inset-0">
            <div className="absolute inset-0 gradient-hero" />
            <img
              src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1920&q=80"
              alt="Modern gym interior"
              className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity"
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black" />
          </div>

          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-20 left-[10%] w-72 h-72 bg-primary/20 rounded-full blur-[120px] floating" data-parallax="0.15" />
            <div className="absolute bottom-20 right-[10%] w-96 h-96 bg-secondary/15 rounded-full blur-[140px] floating-delayed" data-parallax="-0.1" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[200px] floating-slow" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-primary/60" style={{ animation: 'orbit 12s linear infinite' }} />
          </div>

          <div className="container mx-auto px-4 py-32 md:py-40 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              <div
                className={`inline-flex items-center gap-2 px-5 py-2 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium mb-8 transition-opacity duration-300 ${heroAnimate ? 'opacity-100' : 'opacity-0'}`}
                style={heroAnimate ? { animation: 'reveal-up 0.8s ease-out 0.2s both' } : { transform: 'translateY(60px) scale(0.95)' }}
              >
                <Sparkles className="w-4 h-4" />
                AI-Powered Gym Management Platform
                <ChevronRight className="w-3 h-3" />
              </div>

              <h1
                className={`font-display text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-bold text-primary-foreground mb-8 leading-[0.95] tracking-tight transition-opacity duration-300 ${heroAnimate ? 'opacity-100' : 'opacity-0'}`}
                style={heroAnimate ? { animation: 'reveal-up 0.8s ease-out 0.4s both' } : { transform: 'translateY(60px) scale(0.95)' }}
              >
                Transform Your
                <br />
                Gym with{' '}
                <span className="text-shimmer relative">
                  AI Power
                  <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 8" fill="none">
                    <path d="M2 6C50 2 150 2 198 6" stroke="hsl(152 60% 50%)" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                </span>
              </h1>

              <p
                className={`text-lg md:text-xl text-primary-foreground/60 mb-12 max-w-2xl mx-auto leading-relaxed transition-opacity duration-300 ${heroAnimate ? 'opacity-100' : 'opacity-0'}`}
                style={heroAnimate ? { animation: 'reveal-up 0.8s ease-out 0.6s both' } : { transform: 'translateY(60px) scale(0.95)' }}
              >
                Run operations, member engagement, AI plans, and billing from one professional platform built for modern fitness businesses.
              </p>

              <div
                className={`flex flex-col sm:flex-row gap-4 justify-center items-center transition-opacity duration-300 ${heroAnimate ? 'opacity-100' : 'opacity-0'}`}
                style={heroAnimate ? { animation: 'reveal-up 0.8s ease-out 0.8s both' } : { transform: 'translateY(60px) scale(0.95)' }}
              >
                <Button
                  size="lg"
                  className="gradient-primary border-0 text-primary-foreground text-lg px-8 py-6 rounded-xl shadow-neon hover:scale-105 transition-transform duration-300"
                  onClick={() => navigate(isAuthenticated ? '/dashboard' : '/register')}
                >
                  {isAuthenticated ? (
                    <>
                      Go to Dashboard <ArrowRight className="ml-2 w-5 h-5" />
                    </>
                  ) : (
                    <>
                      Start Free Trial <ArrowRight className="ml-2 w-5 h-5" />
                    </>
                  )}
                </Button>
              </div>

              <div
                className={`mt-10 md:mt-16 flex flex-wrap justify-center gap-4 md:gap-8 text-white text-xs sm:text-sm transition-opacity duration-300 ${heroAnimate ? 'opacity-100' : 'opacity-0'}`}
                style={heroAnimate ? { animation: 'reveal-up 0.8s ease-out 1s both' } : { transform: 'translateY(60px) scale(0.95)' }}
              >
                <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-white" />No credit card required</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-white" />14-day free trial</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-white" />Cancel anytime</span>
              </div>
            </div>
          </div>

          <div
            className={`absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-primary-foreground/30 transition-opacity duration-300 ${heroAnimate ? 'opacity-100' : 'opacity-0'}`}
            style={heroAnimate ? { animation: 'reveal-up 0.8s ease-out 1.2s both' } : { transform: 'translateY(60px) scale(0.95)' }}
          >
            <span className="text-xs tracking-widest uppercase">Scroll</span>
            <div className="w-5 h-8 rounded-full border border-primary-foreground/20 flex justify-center pt-1.5">
              <div className="w-1 h-2 rounded-full bg-primary/60 animate-bounce" />
            </div>
          </div>
        </section>

        {/* STATS BAR */}
        <section className="relative -mt-16 z-20">
          <div className="container mx-auto px-4">
            <div className="reveal-flip rounded-2xl p-8 grid grid-cols-2 md:grid-cols-4 gap-6 bg-white border border-border shadow-lg">
              {stats.map((s) => (
                <div key={s.label} className="text-center">
                  <s.icon className="w-6 h-6 text-primary mx-auto mb-2" />
                  <div className="font-display text-3xl md:text-4xl font-bold text-foreground">{s.value}</div>
                  <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
                  <div className="text-[11px] text-muted-foreground/80 mt-1">{typeof s.rawValue === 'number' ? `${s.rawValue.toLocaleString('en-IN')} recorded` : ''}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section className="py-24 md:py-32 bg-background relative overflow-hidden">
          <div className="absolute inset-0 mesh-gradient opacity-50" />
          <div className="container mx-auto px-4 relative">
            <div className="reveal-blur text-center mb-20">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-4">Features</span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                Enterprise-Ready Tools for
                <br />
                <span className="text-gradient">High-Performance Gyms</span>
              </h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Designed for operators who want reliability, measurable outcomes, and a premium member experience.
              </p>
            </div>
            <div className="stagger-children grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {services.map((service, index) => {
                const Icon = featureIcons[index] ?? Sparkles;
                const color = featureColors[index] ?? 'from-primary to-emerald-400';

                return (
                  <ServiceCard
                    key={service.id}
                    title={service.title}
                    description={service.shortDescription}
                    Icon={Icon}
                    color={color}
                    onClick={() => openService({ ...service, Icon, color })}
                  />
                );
              })}
            </div>
          </div>
        </section>

        {/* WHY GYMPOINT */}
        <section className="py-24 md:py-32 gradient-hero relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary/10 rounded-full blur-[150px]" data-parallax="0.2" />
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="reveal-left">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-6">Why GymPoint</span>
                <h2 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-6 leading-tight">
                  Built for
                  <br />
                  <span className="text-gradient-neon">Modern Gym Operations</span>
                </h2>
                <p className="text-primary-foreground/60 text-lg mb-8 leading-relaxed">
                  Whether you run one studio or a multi-location network, GymPoint gives your team the control and clarity required to scale.
                </p>
                <div className="space-y-4 mb-8">
                  {[
                    'Verified gyms visible in a trusted public network',
                    'AI plans are stored and measurable for real progress tracking',
                    'Operational insights for members, billing, and retention',
                    'Support workflows with email notifications for every request',
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                      <span className="text-primary-foreground/70 text-sm">{item}</span>
                    </div>
                  ))}
                </div>
                {!isAuthenticated && (
                  <Button size="lg" asChild className="gradient-primary border-0 text-primary-foreground rounded-xl">
                    <Link to="/register">Get Started Free <ArrowRight className="ml-2 w-5 h-5" /></Link>
                  </Button>
                )}
              </div>
              <div className="reveal-right relative">
                <div className="relative rounded-2xl overflow-hidden shadow-2xl magnetic-hover">
                  <img
                    src="https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800&q=80"
                    alt="Gym workout area"
                    className="w-full h-[500px] object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute bottom-6 left-6 glass-dark rounded-xl p-4 border border-primary-foreground/10" data-parallax="-0.05">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center"><BadgeCheck className="w-5 h-5 text-primary-foreground" /></div>
                      <div>
                        <div className="text-primary-foreground text-sm font-semibold">Verified Gyms</div>
                        <div className="text-primary text-xl font-bold">{formatCompactNumber(overview?.stats.gyms_onboarded ?? 0)}</div>
                      </div>
                    </div>
                  </div>
                  <div className="absolute top-6 right-6 glass-dark rounded-xl p-4 border border-primary-foreground/10" data-parallax="0.05">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-secondary/20 flex items-center justify-center"><Users className="w-5 h-5 text-secondary" /></div>
                      <div>
                        <div className="text-primary-foreground text-sm font-semibold">Active Members</div>
                        <div className="text-secondary text-xl font-bold">{formatCompactNumber(overview?.stats.active_members ?? 0)}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="py-24 md:py-32 bg-background relative">
          <div className="container mx-auto px-4">
            <div className="reveal-scale text-center mb-20">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-4">How It Works</span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">Get Started in <span className="text-gradient">4 Simple Steps</span></h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
              <div className="hidden lg:block absolute top-[60px] left-[12%] right-[12%] h-[2px] bg-gradient-to-r from-primary/30 via-primary/60 to-primary/30" />
              {steps.map((s, i) => (
                <div key={s.step} className="reveal-slide-up text-center relative" style={{ transitionDelay: `${i * 0.15}s` }}>
                  <div className="relative inline-flex mb-6">
                    <div className="w-20 h-20 rounded-2xl bg-card border-2 border-primary/20 flex items-center justify-center mx-auto shadow-card hover:shadow-neon transition-shadow duration-500 hover:border-primary/50 magnetic-hover">
                      <s.icon className="w-8 h-8 text-primary" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground shadow-lg">{s.step}</div>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-foreground mb-2">{s.title}</h3>
                  <p className="text-muted-foreground text-sm">{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* POWERED BY GYMPOINT */}
        <section className="py-24 md:py-32 bg-gradient-to-b from-background to-primary/5 relative overflow-hidden">
          <div className="absolute inset-0 mesh-gradient opacity-20" />
          <div className="container mx-auto px-4 relative z-10">
            <div className="reveal-rotate text-center mb-20">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-4">Powered by GymPoint</span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-6">Enterprise-Grade <span className="text-gradient">Fitness Management</span></h2>
              <p className="text-muted-foreground text-lg max-w-3xl mx-auto leading-relaxed">
                Built for fitness operators who demand reliability, real-time insights, and seamless integration across all gym operations.
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="reveal-left space-y-8">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-foreground mb-2">Unified Operations Hub</h3>
                    <p className="text-muted-foreground leading-relaxed">Centralize member management, AI planning, payments, and support in one professional platform.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
                    <BarChart3 className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-foreground mb-2">Real-Time Analytics</h3>
                    <p className="text-muted-foreground leading-relaxed">Track member retention, revenue trends, gym performance, and growth metrics with live dashboards.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
                    <Lock className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-foreground mb-2">Enterprise Security</h3>
                    <p className="text-muted-foreground leading-relaxed">Bank-grade encryption, multi-tenant isolation, and role-based access controls for complete data protection.</p>
                  </div>
                </div>
              </div>

              <div className="reveal-right">
                <div className="grid grid-cols-2 gap-4">
                  <div className="group">
                    <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 hover:bg-primary/10 transition-colors duration-300">
                      <div className="text-4xl font-display font-bold text-primary mb-2">{(overview?.stats.gyms_onboarded ?? 0).toLocaleString('en-IN')}</div>
                      <div className="text-sm text-muted-foreground">Verified Gyms</div>
                    </div>
                  </div>
                  <div className="group">
                    <div className="rounded-2xl border border-secondary/20 bg-secondary/5 p-6 hover:bg-secondary/10 transition-colors duration-300">
                      <div className="text-4xl font-display font-bold text-secondary mb-2">{(overview?.stats.active_members ?? 0).toLocaleString('en-IN')}</div>
                      <div className="text-sm text-muted-foreground">Active Members</div>
                    </div>
                  </div>
                  <div className="group">
                    <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6 hover:bg-emerald-500/10 transition-colors duration-300">
                      <div className="text-4xl font-display font-bold text-emerald-600 mb-2">{(overview?.stats.ai_plans_generated ?? 0).toLocaleString('en-IN')}</div>
                      <div className="text-sm text-muted-foreground">AI Plans Generated</div>
                    </div>
                  </div>
                  <div className="group">
                    <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6 hover:bg-amber-500/10 transition-colors duration-300">
                      <div className="text-4xl font-display font-bold text-amber-600 mb-2">{(overview?.coverage.cities_count ?? 0).toLocaleString('en-IN')}</div>
                      <div className="text-sm text-muted-foreground">Cities Covered</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TRUSTED PARTNERS */}
        <section className="py-24 md:py-32 relative overflow-hidden">
          <div className="w-full px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="reveal-blur text-center mb-14">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-4">
                <Building2 className="w-3.5 h-3.5" /> Trusted Partners
              </span>
              <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-4">
                Trusted by <span className="text-shimmer">Verified Gyms</span>
              </h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Across {(overview?.coverage.cities_count ?? 0).toLocaleString('en-IN')} cities in India with verified operational profiles.
              </p>
            </div>

            {visiblePartners.length === 0 ? (
              <div className="reveal rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground max-w-2xl mx-auto">
                Verified partner gyms will appear here as soon as onboarding records are available.
              </div>
            ) : (
              <div className="relative overflow-hidden py-2">
                <div className="absolute inset-y-0 left-0 w-20 sm:w-32 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
                <div className="absolute inset-y-0 right-0 w-20 sm:w-32 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
                <div className="flex w-max gap-5 px-0 sm:px-2 scroll-marquee">
                  {marqueePartners.map((gym, index) => (
                    <div key={`${gym.id}-${index}`} className="group flex-shrink-0 w-[280px] sm:w-[300px] rounded-2xl bg-background border border-border shadow-card p-6 hover:shadow-elevated transition-all duration-400">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center shadow-sm overflow-hidden">
                          {gym.logo_url ? (
                            <img src={gym.logo_url} alt={`${gym.name} logo`} className="w-full h-full object-cover" loading="lazy" />
                          ) : (
                            <div className="w-full h-full gradient-primary flex items-center justify-center">
                              <span className="font-display font-bold text-lg text-primary-foreground">{getInitial(gym.name)}</span>
                            </div>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                          <BadgeCheck className="w-3.5 h-3.5" /> Verified
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-semibold text-foreground leading-tight mb-2">{gym.name}</h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                        <MapPin className="w-4 h-4 text-primary" />
                        <span>{gym.city || gym.address || 'India'}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm border-t border-border pt-3">
                        <span className="text-muted-foreground">Active members</span>
                        <span className="font-semibold text-foreground">{(gym.member_count || 0).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="py-24 md:py-32 bg-background relative overflow-hidden">
          <div className="absolute inset-0 mesh-gradient opacity-30" />
          <div className="absolute top-6 right-0 w-72 h-72 bg-primary/10 rounded-full blur-[140px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-secondary/10 rounded-full blur-[140px] pointer-events-none" />
          <div className="container mx-auto px-4 relative">
            <div className="reveal-blur text-center mb-16">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-4"><Heart className="w-3 h-3" />Testimonials</span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                Trusted by <span className="text-shimmer">Gym Owners</span> who expect results
              </h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
                Real feedback from operators, trainers, and fitness teams using GymPoint to run a sharper, more reliable business.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 mt-6 text-xs sm:text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-card border border-border">
                  <BadgeCheck className="w-4 h-4 text-primary" /> Verified client feedback
                </span>
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-card border border-border">
                  <Clock3 className="w-4 h-4 text-primary" /> Auto-rotating featured stories
                </span>
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-card border border-border">
                  <Quote className="w-4 h-4 text-primary" /> Real platform usage
                </span>
              </div>
            </div>

            {testimonials.length === 0 ? (
              <div className="reveal rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground max-w-2xl mx-auto">
                Testimonials will appear here when verified client feedback is published.
              </div>
            ) : (
              <div className="max-w-5xl mx-auto reveal">
                <div className="relative rounded-[2rem] border border-border bg-card shadow-elevated overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 pointer-events-none" />
                  <div
                    className="flex transition-transform duration-700 ease-out relative z-10"
                    style={{ transform: `translateX(-${activeSlide * 100}%)` }}
                  >
                    {testimonials.map((t) => (
                      <article key={t.id} className="min-w-full p-6 sm:p-8 md:p-12">
                        <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 items-center">
                          <div className="relative rounded-3xl bg-background/90 border border-border p-6 sm:p-8 shadow-card">
                            <div className="absolute top-5 right-5 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                              <Quote className="w-5 h-5" />
                            </div>
                            <div className="flex gap-1 mb-6">
                              {Array.from({ length: t.rating }).map((_, j) => (
                                <Star key={`${t.id}-${j}`} className="w-5 h-5 fill-amber-400 text-amber-400" />
                              ))}
                            </div>
                            <p className="text-lg md:text-xl text-foreground/90 leading-relaxed mb-8">
                              “{t.text}”
                            </p>
                            <div className="flex flex-wrap items-center gap-3">
                              <div className="flex items-center gap-4">
                                {t.image ? (
                                  <img src={t.image} alt={t.name} className="w-14 h-14 rounded-full object-cover ring-2 ring-primary/20" loading="lazy" />
                                ) : (
                                  <div className="w-14 h-14 rounded-full bg-primary/10 ring-2 ring-primary/20 flex items-center justify-center text-primary font-semibold">
                                    {getInitial(t.name)}
                                  </div>
                                )}
                                <div>
                                  <div className="font-semibold text-foreground text-base">{t.name}</div>
                                  <div className="text-sm text-muted-foreground">{t.role || 'GymPoint Customer'}</div>
                                </div>
                              </div>
                              <span className="inline-flex items-center px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-semibold">
                                Customer story
                              </span>
                            </div>
                          </div>

                          <div className="grid gap-4">
                            <div className="rounded-2xl border border-border bg-background p-5 shadow-card">
                              <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Impact</div>
                              <div className="font-display text-2xl font-bold text-foreground">Higher retention and cleaner operations</div>
                            </div>
                            <div className="rounded-2xl border border-border bg-background p-5 shadow-card">
                              <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Used by</div>
                              <div className="font-display text-2xl font-bold text-foreground">Gym owners, trainers, and managers</div>
                            </div>
                            <div className="rounded-2xl border border-border bg-background p-5 shadow-card">
                              <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Rating</div>
                              <div className="flex items-center justify-between">
                                <div className="font-display text-2xl font-bold text-foreground">{t.rating}.0 / 5</div>
                                <div className="flex gap-1">
                                  {Array.from({ length: 5 }).map((_, j) => (
                                    <Star key={`${t.id}-stat-${j}`} className={`w-4 h-4 ${j < t.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>


                </div>

                {testimonials.length > 1 && (
                  <div className="mt-6 flex justify-center gap-2">
                    {testimonials.map((t, i) => (
                      <button
                        key={`dot-${t.id}`}
                        type="button"
                        onClick={() => setActiveSlide(i)}
                        className={`h-2.5 rounded-full transition-all ${i === activeSlide ? 'w-8 bg-primary' : 'w-2.5 bg-primary/30 hover:bg-primary/50'}`}
                        aria-label={`Go to testimonial ${i + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* AI SHOWCASE */}
        <section className="py-24 md:py-32 gradient-hero relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 right-0 w-80 h-80 bg-primary/10 rounded-full blur-[150px]" data-parallax="0.15" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/10 rounded-full blur-[120px]" data-parallax="-0.1" />
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="reveal-right order-2 lg:order-1">
                <div className="relative magnetic-hover">
                  <img src="https://images.unsplash.com/photo-1550345332-09e3ac987658?w=800&q=80" alt="AI-powered fitness planning" className="rounded-2xl shadow-2xl w-full h-[480px] object-cover" loading="lazy" />
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-black/40 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 glass-dark rounded-xl p-5 border border-primary-foreground/10">
                    <div className="flex items-center gap-2 mb-3">
                      <Brain className="w-5 h-5 text-primary" />
                      <span className="text-primary-foreground text-sm font-semibold">AI-Generated Plan</span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="bg-primary/10 rounded-lg p-2"><div className="text-primary text-lg font-bold">2,400</div><div className="text-primary-foreground/50 text-[10px]">Calories/Day</div></div>
                      <div className="bg-secondary/10 rounded-lg p-2"><div className="text-secondary text-lg font-bold">5 Days</div><div className="text-primary-foreground/50 text-[10px]">Workout/Week</div></div>
                      <div className="bg-amber-500/10 rounded-lg p-2"><div className="text-amber-400 text-lg font-bold">12 Wks</div><div className="text-primary-foreground/50 text-[10px]">Program</div></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="reveal-left order-1 lg:order-2">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-6"><Brain className="w-3 h-3" />AI Technology</span>
                <h2 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-6 leading-tight">
                  Intelligent Plans,
                  <br />
                  <span className="text-shimmer">Real Results</span>
                </h2>
                <p className="text-primary-foreground/60 text-lg mb-8 leading-relaxed">Our AI analyzes each member's body metrics, fitness goals, and dietary preferences to create practical workout routines and nutrition plans.</p>
                <div className="space-y-4">
                  {[
                    'BMI & BMR calculated using Mifflin-St Jeor formula',
                    '7-day personalized diet plans (Veg & Non-Veg)',
                    'Progressive workout routines with practical periodization',
                    'Supplement recommendations aligned to goals',
                  ].map((item) => (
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

        {/* FINAL CTA */}
        <section className="py-24 md:py-32 bg-background relative overflow-hidden">
          <div className="absolute inset-0 mesh-gradient opacity-40" />
          <div className="container mx-auto px-4 text-center relative z-10">
            <div className="reveal-zoom max-w-3xl mx-auto">
              <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-8 shadow-neon float-smooth">
                <Dumbbell className="w-10 h-10 text-primary-foreground" />
              </div>
              <h2 className="font-display text-4xl md:text-6xl font-bold text-foreground mb-6">
                Ready to Transform
                <br />
                Your <span className="text-shimmer">Gym?</span>
              </h2>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-10">Join fitness businesses already using GymPoint to scale with confidence and clarity.</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  size="lg"
                  className="gradient-primary border-0 text-primary-foreground text-lg px-10 py-6 rounded-xl shadow-neon hover:scale-105 transition-transform duration-300"
                  onClick={() => navigate(isAuthenticated ? '/dashboard' : '/register')}
                >
                  {isAuthenticated ? (
                    <>
                      Go to Dashboard <ArrowRight className="ml-2 w-5 h-5" />
                    </>
                  ) : (
                    <>
                      Start Free Trial <ArrowRight className="ml-2 w-5 h-5" />
                    </>
                  )}
                </Button>
                <Button size="lg" variant="outline" asChild className="text-lg px-10 py-6 rounded-xl">
                  <Link to="/contact">Talk to Sales</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <ServiceModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          serviceData={selectedService}
        />
      </div>
    </PublicLayout>
  );
}
