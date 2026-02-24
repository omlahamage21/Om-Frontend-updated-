import PublicLayout from '@/components/PublicLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { Brain, Heart, Shield, TrendingUp, Users, Target, Zap, Globe, Award, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const values = [
  { icon: Brain, title: 'AI-First Approach', description: 'We believe AI can revolutionize personalized fitness, making expert-level guidance accessible to everyone.', color: 'from-primary to-emerald-400' },
  { icon: Heart, title: 'Health Focused', description: 'Every feature is designed with member health outcomes in mind, from BMI tracking to smart nutrition plans.', color: 'from-rose-500 to-pink-400' },
  { icon: Shield, title: 'Data Security', description: 'Multi-tenant architecture ensures complete data isolation. Your gym data stays yours — always.', color: 'from-secondary to-blue-400' },
  { icon: TrendingUp, title: 'Scalable Growth', description: 'From a single gym to a franchise chain, FitGenius scales seamlessly with your business.', color: 'from-amber-500 to-orange-400' },
  { icon: Users, title: 'Community Driven', description: 'Built by fitness enthusiasts for fitness entrepreneurs. We understand the gym business inside out.', color: 'from-purple-500 to-violet-400' },
  { icon: Globe, title: 'India-First, Global Ready', description: 'Designed for the Indian fitness market with support for INR, regional preferences, and local compliance.', color: 'from-cyan-500 to-teal-400' },
];

const milestones = [
  { year: '2023', title: 'Founded', description: 'FitGenius was born from the frustration of managing a gym with spreadsheets and WhatsApp groups.' },
  { year: '2024', title: 'AI Launch', description: 'Integrated OpenAI for personalized diet & workout plan generation. 100 gyms onboarded in 3 months.' },
  { year: '2025', title: 'Scale Up', description: 'Crossed 500+ gyms and 50K active members. Launched multi-gym management for franchise owners.' },
  { year: '2026', title: 'The Future', description: 'Mobile app, wearable integration, AI chat assistant, and expansion to Southeast Asian markets.' },
];

const team = [
  { name: 'Aarav Patel', role: 'Founder & CEO', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face', bio: 'Ex-Google engineer and gym owner who experienced the pain of manual gym management firsthand.' },
  { name: 'Diya Sharma', role: 'CTO', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face', bio: 'Full-stack architect with 10+ years in SaaS. Leads our engineering team and AI integrations.' },
  { name: 'Karan Mehta', role: 'Head of AI', image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face', bio: 'ML researcher specializing in health-tech. Built our proprietary plan generation algorithms.' },
  { name: 'Meera Joshi', role: 'Head of Design', image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face', bio: 'Award-winning designer who believes gym software should look as good as a modern fitness studio.' },
];

const stats = [
  { value: '500+', label: 'Gyms Trust Us' },
  { value: '50K+', label: 'Active Members' },
  { value: '1M+', label: 'AI Plans Generated' },
  { value: '15+', label: 'Cities in India' },
];

export default function About() {
  const revealRef = useScrollReveal();

  return (
    <PublicLayout>
      <div ref={revealRef}>
        {/* Hero */}
        <section className="relative overflow-hidden py-24 md:py-32">
          <div className="absolute inset-0 gradient-hero" />
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-20 left-[10%] w-72 h-72 bg-primary/15 rounded-full blur-[120px] floating" />
            <div className="absolute bottom-20 right-[15%] w-96 h-96 bg-secondary/10 rounded-full blur-[140px] floating-delayed" />
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center">
              <div className="reveal inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-6">
                <Award className="w-3.5 h-3.5" /> Our Story
              </div>
              <h1 className="reveal font-display text-4xl md:text-6xl font-bold text-primary-foreground mb-6">
                About <span className="text-gradient-neon">FitGenius</span>
              </h1>
              <p className="reveal text-lg md:text-xl text-primary-foreground/60 leading-relaxed">
                We're building the future of gym management — where artificial intelligence meets fitness expertise to transform how gyms operate and how members achieve their health goals.
              </p>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="relative -mt-12 z-20">
          <div className="container mx-auto px-4">
            <div className="reveal glass-card rounded-2xl p-8 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
              {stats.map((s) => (
                <div key={s.label} className="text-center">
                  <div className="font-display text-3xl md:text-4xl font-bold text-foreground">{s.value}</div>
                  <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Origin Story */}
        <section className="py-20 md:py-28 bg-background">
          <div className="container mx-auto px-4">
            <div className="reveal grid md:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
              <div className="rounded-2xl overflow-hidden shadow-2xl">
                <img src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=700&q=80" alt="Modern gym interior" className="w-full h-[400px] object-cover" loading="lazy" />
              </div>
              <div>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">
                  Born from <span className="text-gradient">Real Struggle</span>
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  FitGenius was born in 2023 when our founder, Aarav Patel — a software engineer and gym owner — realized that most gym management tools were outdated, expensive, and disconnected from the modern fitness experience.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  He was managing 200+ members using spreadsheets, WhatsApp groups, and manual follow-ups. Diet plans were generic PDFs downloaded from the internet. Payment tracking was a nightmare.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  So he built FitGenius — an AI-powered, all-in-one platform that automates everything from personalized health plans to payment reminders, giving gym owners their time back to focus on what matters: their members.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-20 md:py-28 gradient-hero relative overflow-hidden">
          <div className="absolute inset-0 mesh-gradient opacity-30" />
          <div className="container mx-auto px-4 relative">
            <div className="reveal text-center mb-16">
              <h2 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-4">
                Our <span className="text-gradient-neon">Core Values</span>
              </h2>
              <p className="text-primary-foreground/60 text-lg max-w-2xl mx-auto">
                The principles that guide every decision we make, every feature we build, and every gym we serve.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {values.map((v, i) => (
                <div
                  key={v.title}
                  className="reveal group p-7 rounded-2xl bg-card/10 backdrop-blur-sm border border-primary-foreground/10 hover:border-primary/30 transition-all duration-500 hover:-translate-y-1"
                  style={{ transitionDelay: `${i * 0.05}s` }}
                >
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${v.color} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <v.icon className="w-7 h-7 text-primary-foreground" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-primary-foreground mb-2">{v.title}</h3>
                  <p className="text-sm text-primary-foreground/60">{v.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="py-20 md:py-28 bg-background">
          <div className="container mx-auto px-4">
            <div className="reveal text-center mb-16">
              <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-4">
                Our <span className="text-gradient">Journey</span>
              </h2>
            </div>
            <div className="max-w-3xl mx-auto relative">
              <div className="absolute left-[20px] md:left-1/2 top-0 bottom-0 w-[2px] bg-gradient-to-b from-primary/50 via-primary/30 to-transparent" />
              {milestones.map((m, i) => (
                <div key={m.year} className={`reveal relative flex gap-6 md:gap-0 mb-12 last:mb-0 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`} style={{ transitionDelay: `${i * 0.1}s` }}>
                  <div className={`hidden md:block md:w-1/2 ${i % 2 === 0 ? 'md:pr-12 md:text-right' : 'md:pl-12'}`}>
                    <div className="bg-card border border-border rounded-xl p-6 shadow-card">
                      <div className="font-display text-sm font-bold text-primary mb-1">{m.year}</div>
                      <h3 className="font-display text-lg font-bold text-foreground mb-2">{m.title}</h3>
                      <p className="text-sm text-muted-foreground">{m.description}</p>
                    </div>
                  </div>
                  <div className="absolute left-[12px] md:left-1/2 md:-translate-x-1/2 w-4 h-4 rounded-full gradient-primary border-4 border-background shadow-neon z-10 mt-6" />
                  <div className="md:hidden pl-10">
                    <div className="bg-card border border-border rounded-xl p-6 shadow-card">
                      <div className="font-display text-sm font-bold text-primary mb-1">{m.year}</div>
                      <h3 className="font-display text-lg font-bold text-foreground mb-2">{m.title}</h3>
                      <p className="text-sm text-muted-foreground">{m.description}</p>
                    </div>
                  </div>
                  <div className="hidden md:block md:w-1/2" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="py-20 md:py-28 bg-background">
          <div className="container mx-auto px-4">
            <div className="reveal text-center mb-16">
              <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-4">
                Meet the <span className="text-gradient">Team</span>
              </h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                The passionate people behind FitGenius who are on a mission to revolutionize fitness technology.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
              {team.map((member, i) => (
                <div key={member.name} className="reveal group text-center" style={{ transitionDelay: `${i * 0.08}s` }}>
                  <div className="relative w-32 h-32 mx-auto mb-4 rounded-2xl overflow-hidden shadow-elevated group-hover:shadow-neon transition-shadow duration-500">
                    <img src={member.image} alt={member.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-foreground">{member.name}</h3>
                  <p className="text-primary text-sm font-medium mb-2">{member.role}</p>
                  <p className="text-xs text-muted-foreground">{member.bio}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mission CTA */}
        <section className="py-20 gradient-hero relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-10 right-[20%] w-64 h-64 bg-primary/10 rounded-full blur-[100px]" />
          </div>
          <div className="container mx-auto px-4 relative z-10 text-center reveal">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-6">Our Mission</h2>
            <p className="text-primary-foreground/60 text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
              To empower gym owners with intelligent tools that automate operations, personalize member experiences through AI, and drive sustainable business growth. We envision a world where every gym, regardless of size, has access to enterprise-grade technology.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="gradient-primary border-0 text-primary-foreground rounded-xl shadow-neon">
                <Link to="/register">Join Us Today <ArrowRight className="ml-2 w-4 h-4" /></Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10 rounded-xl">
                <Link to="/careers">We're Hiring <Zap className="ml-2 w-4 h-4" /></Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
