import PublicLayout from '@/components/PublicLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import {
  Building2,
  Briefcase,
  Sparkles,
  Target,
  Goal,
  Workflow,
  Palette,
  Cpu,
  RefreshCcw,
  Users,
  CreditCard,
  Activity,
  ClipboardList,
  BarChart3,
  Smartphone,
  Shield,
  Lightbulb,
  Handshake,
  Rocket,
  Brain,
  Watch,
  Link2,
  Bot,
  CheckCircle2,
  Star,
  ArrowRight,
  Crown,
  Mail,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const missionPoints = [
  'Develop innovative and scalable software solutions for real-world business challenges.',
  'Enable businesses to transition from manual operations to intelligent digital systems.',
  'Deliver high-quality, user-friendly, performance-driven digital platforms.',
  'Build long-term partnerships grounded in trust, innovation, and measurable results.',
];

const approach = [
  {
    icon: Workflow,
    title: 'Understanding Business Needs',
    description: 'We start with the real operational challenges teams face every day before writing a single line of code.',
  },
  {
    icon: Palette,
    title: 'Design & User Experience',
    description: 'We focus on clean, intuitive interfaces that are easy to adopt for teams of every technical level.',
  },
  {
    icon: Cpu,
    title: 'Technology Implementation',
    description: 'We use modern technologies and scalable architecture for speed, reliability, and future readiness.',
  },
  {
    icon: RefreshCcw,
    title: 'Continuous Improvement',
    description: 'We evolve products continuously through user feedback, analytics, and changing market needs.',
  },
];

const features = [
  { icon: Users, title: 'Member Management System' },
  { icon: Activity, title: 'Attendance & Activity Tracking' },
  { icon: CreditCard, title: 'Subscription & Payment Management' },
  { icon: ClipboardList, title: 'Trainer & Staff Management' },
  { icon: BarChart3, title: 'Reports and Analytics Dashboard' },
  { icon: Smartphone, title: 'Mobile-Friendly, Easy-to-Use Experience' },
];

const commitments = [
  { icon: CheckCircle2, text: 'Simplifying gym operations' },
  { icon: Star, text: 'Enhancing customer experience' },
  { icon: Rocket, text: 'Supporting business scalability' },
  { icon: Shield, text: 'Delivering reliable and secure digital solutions' },
];

const futureScope = [
  { icon: Brain, text: 'AI-based insights and recommendations' },
  { icon: BarChart3, text: 'Advanced analytics and performance tracking' },
  { icon: Link2, text: 'Integrations with fitness devices and apps' },
  { icon: Bot, text: 'Enhanced automation for business workflows' },
];

export default function About() {
  const revealRef = useScrollReveal();

  return (
    <PublicLayout>
      <div ref={revealRef}>
        <section className="relative overflow-hidden py-20 md:py-32">
          <div className="absolute inset-0 gradient-hero" />
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-20 left-[10%] w-48 md:w-72 h-48 md:h-72 bg-primary/15 rounded-full blur-[120px] floating" data-parallax="0.15" />
            <div className="absolute bottom-20 right-[15%] w-64 md:w-96 h-64 md:h-96 bg-secondary/10 rounded-full blur-[140px] floating-delayed" data-parallax="-0.1" />
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center">
              <div className="reveal-scale inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-6">
                <Building2 className="w-3.5 h-3.5" /> About Us
              </div>
              <h1 className="reveal-blur font-display text-3xl sm:text-4xl md:text-6xl font-bold text-primary-foreground mb-6">
                About <span className="text-shimmer">GymPoint</span>
              </h1>
              <p className="reveal text-base sm:text-lg md:text-xl text-primary-foreground/60 leading-relaxed px-2">
                GymPoint is developed and managed by Rudransh Infotech Private Limited to help fitness businesses move from manual operations to intelligent digital systems.
              </p>
            </div>
          </div>
        </section>

        <section className="relative -mt-10 z-20">
          <div className="container mx-auto px-4">
            <div className="reveal-flip glass-card rounded-2xl p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 max-w-5xl mx-auto">
              {[
                {
                  icon: Briefcase,
                  title: 'Company Overview',
                  description:
                    'Rudransh Infotech operates at the intersection of technology, strategy, and design to build scalable digital products.',
                },
                {
                  icon: Sparkles,
                  title: 'About GymPoint',
                  description:
                    'GymPoint digitizes gym operations, improves member engagement, and reduces admin overhead for fitness teams.',
                },
                {
                  icon: Goal,
                  title: 'Why It Matters',
                  description:
                    'Our focus is measurable business impact through better workflows, stronger user experience, and sustainable growth.',
                },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl bg-background/70 border border-border p-5">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center mb-3">
                    <item.icon className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 md:py-24 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center max-w-5xl mx-auto">
              <div className="reveal-left rounded-2xl overflow-hidden shadow-2xl magnetic-hover">
                <img src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=700&q=80" alt="Modern gym interior" className="w-full h-[250px] sm:h-[350px] md:h-[400px] object-cover" loading="lazy" />
              </div>
              <div className="reveal-right">
                <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4 md:mb-6">
                  Built for the <span className="text-gradient">Fitness Industry</span>
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4">
                  GymPoint is a complete digital management solution for gyms and fitness centers. It helps gym owners, trainers, and administrators manage memberships, track performance, handle payments, and run day-to-day operations more efficiently.
                </p>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4">
                  By replacing manual processes with automated systems, GymPoint reduces administrative work and gives teams more time to focus on member success and business growth.
                </p>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  It is a direct extension of Rudransh Infotech's vision to create practical, scalable, and result-oriented digital platforms.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 md:py-24 bg-muted/30 border-y border-border">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <div className="reveal-scale text-center mb-12 md:mb-16">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-4">
                  <Building2 className="w-3.5 h-3.5" /> The Company Behind GymPoint
                </div>
                <h2 className="font-display text-2xl sm:text-3xl md:text-5xl font-bold text-foreground mb-4">
                  Rudransh Infotech <span className="text-gradient">Private Limited</span>
                </h2>
                <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto">
                  A technology-driven organization committed to scalable, business-focused, and result-oriented digital solutions.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8 md:gap-10 items-start mb-12 md:mb-16">
                <div className="reveal-left space-y-6">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
                      <Target className="w-5 h-5 text-primary" /> Vision
                    </h3>
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                      To become a leading provider of digital transformation solutions that empower businesses to operate efficiently, scale seamlessly, and compete in a rapidly evolving digital world.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
                      <Goal className="w-5 h-5 text-primary" /> Mission
                    </h3>
                    <ul className="space-y-2 text-sm sm:text-base text-muted-foreground leading-relaxed">
                      {missionPoints.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-primary mt-1 shrink-0" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="reveal-right">
                  <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-card h-full">
                    <h3 className="font-display text-lg md:text-xl font-semibold text-foreground mb-4">
                      Our Commitment
                    </h3>
                    <ul className="space-y-4">
                      {commitments.map((item) => (
                        <li key={item.text} className="flex gap-3">
                          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                            <item.icon className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground text-sm md:text-base">{item.text}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="reveal-flip rounded-2xl bg-card border border-border p-6 md:p-8 shadow-card">
                <h3 className="font-display text-lg md:text-xl font-semibold text-foreground mb-3">
                  Leadership
                </h3>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4">
                  GymPoint is led by <strong className="text-foreground">Vivek Kamble</strong>, Founder & Director of Rudransh Infotech Private Limited. With a strong entrepreneurial mindset and a focus on innovation, he drives the company toward building solutions that are technically robust and aligned with long-term business growth.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button asChild variant="default" className="gradient-primary border-0 text-primary-foreground">
                    <a href="https://www.rudranshdevelopment.com" target="_blank" rel="noreferrer noopener">
                      <ExternalLink className="w-4 h-4 mr-2" /> Visit Rudransh Infotech
                    </a>
                  </Button>
                  <Button asChild variant="outline">
                    <Link to="/contact">
                      <Mail className="w-4 h-4 mr-2" /> Contact Us
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 md:py-24 bg-background">
          <div className="container mx-auto px-4 relative">
            <div className="reveal-blur text-center mb-10 md:mb-16">
              <h2 className="font-display text-2xl sm:text-3xl md:text-5xl font-bold text-foreground mb-4">
                Our <span className="text-gradient">Approach</span>
              </h2>
              <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto px-2">
                A structured product methodology that keeps GymPoint practical, efficient, and future-ready.
              </p>
            </div>
            <div className="stagger-children grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 max-w-6xl mx-auto">
              {approach.map((item) => (
                <div key={item.title} className="tilt-hover group p-5 md:p-6 rounded-2xl bg-card border border-border hover:border-primary/30 transition-all duration-500 shadow-card">
                  <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center mb-4 shadow-lg">
                    <item.icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <h3 className="font-display text-base md:text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 md:py-20 bg-muted/30 border-y border-border">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="reveal text-center mb-10">
                <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3">
                  Key Features of <span className="text-gradient">GymPoint</span>
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
                {features.map((feature) => (
                  <div key={feature.title} className="reveal-right rounded-2xl bg-card border border-border p-5 shadow-card flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <feature.icon className="w-5 h-5 text-primary" />
                    </div>
                    <p className="text-sm font-medium text-foreground">{feature.title}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 md:py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <div className="reveal text-center mb-10 md:mb-12">
                <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3">
                  Future <span className="text-gradient">Scope</span>
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  GymPoint is continuously evolving into a comprehensive fitness management ecosystem.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-4 md:gap-5">
                {futureScope.map((item) => (
                  <div key={item.text} className="reveal-left rounded-2xl border border-border bg-card p-5 shadow-card flex gap-3 items-start">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <item.icon className="w-5 h-5 text-primary" />
                    </div>
                    <p className="text-sm text-foreground leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 md:py-20 gradient-hero relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-10 right-[20%] w-64 h-64 bg-primary/10 rounded-full blur-[100px]" data-parallax="0.15" />
          </div>
          <div className="container mx-auto px-4 relative z-10 text-center">
            <div className="reveal-zoom">
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-primary-foreground mb-4 md:mb-6">
                More Than Software. A Digital Growth Partner.
              </h2>
              <p className="text-primary-foreground/60 text-base md:text-lg max-w-2xl mx-auto mb-6 md:mb-8 leading-relaxed px-2">
                GymPoint represents our commitment to practical innovation and digital transformation. Backed by Rudransh Infotech Private Limited, we are focused on helping fitness businesses become smarter, more efficient, and future-ready.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center px-4">
                <Button size="lg" asChild className="gradient-primary border-0 text-primary-foreground rounded-xl shadow-neon w-full sm:w-auto">
                  <Link to="/register">Start with GymPoint <ArrowRight className="ml-2 w-4 h-4" /></Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="border-primary-foreground/20 text-black hover:bg-primary-foreground/10 rounded-xl w-full sm:w-auto">
                  <Link to="/contact">Talk to Our Team <Mail className="ml-2 w-4 h-4" /></Link>
                </Button>
              </div>

              <div className="mt-6">
                <p className="text-primary-foreground/50 text-xs sm:text-sm inline-flex items-center gap-2">
                  <Crown className="w-4 h-4 text-primary" />
                  Founded and led by Vivek Kamble, Rudransh Infotech Private Limited
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
