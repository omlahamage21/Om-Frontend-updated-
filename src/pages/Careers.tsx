import PublicLayout from '@/components/PublicLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Briefcase, ArrowRight, Heart, Zap, Globe, GraduationCap, Coffee, Dumbbell, Shield, TrendingUp } from 'lucide-react';

const openings = [
  { title: 'Senior Full-Stack Developer', department: 'Engineering', location: 'Mumbai, India (Hybrid)', type: 'Full-time', description: 'Build and scale our AI-powered gym management platform using React, FastAPI, and modern cloud infrastructure.' },
  { title: 'AI/ML Engineer', department: 'AI & Data', location: 'Remote (India)', type: 'Full-time', description: 'Design and implement personalized diet & workout plan generation models using OpenAI APIs and custom ML pipelines.' },
  { title: 'Product Designer (UI/UX)', department: 'Design', location: 'Mumbai, India (Hybrid)', type: 'Full-time', description: 'Craft beautiful, intuitive experiences for gym owners, trainers, and members across web and mobile.' },
  { title: 'DevOps Engineer', department: 'Infrastructure', location: 'Remote (India)', type: 'Full-time', description: 'Manage our Docker-based deployments, CI/CD pipelines, and ensure 99.9% uptime.' },
  { title: 'Customer Success Manager', department: 'Operations', location: 'Mumbai, India', type: 'Full-time', description: 'Onboard gym owners, provide training, and ensure maximum value from the FitGenius platform.' },
  { title: 'Content Marketing Intern', department: 'Marketing', location: 'Remote (India)', type: 'Internship', description: 'Create engaging blog posts, case studies, and social media content about fitness technology.' },
];

const perks = [
  { icon: Heart, title: 'Health Insurance', description: 'Comprehensive health coverage for you and your family.' },
  { icon: Dumbbell, title: 'Free Gym Membership', description: 'Stay fit with a complimentary gym membership at any partner gym.' },
  { icon: Coffee, title: 'Flexible Hours', description: 'Work when you\'re most productive — we value output, not hours.' },
  { icon: Globe, title: 'Remote-First', description: 'Work from anywhere in India. Our hybrid model gives you freedom.' },
  { icon: GraduationCap, title: 'Learning Budget', description: '₹50,000/year for courses, conferences, and professional growth.' },
  { icon: TrendingUp, title: 'Stock Options', description: 'Be a stakeholder in our growth with competitive ESOPs.' },
];

export default function Careers() {
  const revealRef = useScrollReveal();

  return (
    <PublicLayout>
      <div ref={revealRef}>
        {/* Hero */}
        <section className="relative overflow-hidden py-24 md:py-32">
          <div className="absolute inset-0 gradient-hero" />
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-20 left-[15%] w-72 h-72 bg-primary/15 rounded-full blur-[120px] floating" data-parallax="0.15" />
            <div className="absolute bottom-10 right-[10%] w-96 h-96 bg-secondary/10 rounded-full blur-[140px] floating-delayed" data-parallax="-0.1" />
          </div>
          <div className="container mx-auto px-4 relative z-10 text-center">
            <div className="reveal-scale inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-6">
              <Briefcase className="w-3.5 h-3.5" /> We're Hiring
            </div>
            <h1 className="reveal-blur font-display text-4xl md:text-6xl font-bold text-primary-foreground mb-6">
              Build the Future of <span className="text-shimmer">Fitness Tech</span>
            </h1>
            <p className="reveal text-lg md:text-xl text-primary-foreground/60 max-w-2xl mx-auto mb-8">
              Join a passionate team that's transforming how gyms operate worldwide.
            </p>
            <div className="reveal flex justify-center gap-4">
              <Button size="lg" asChild className="gradient-primary border-0 text-primary-foreground rounded-xl shadow-neon">
                <a href="#openings">View Open Positions <ArrowRight className="ml-2 w-4 h-4" /></a>
              </Button>
            </div>
          </div>
        </section>

        {/* Culture / Perks */}
        <section className="py-20 md:py-28 bg-background relative overflow-hidden">
          <div className="absolute inset-0 mesh-gradient opacity-30" />
          <div className="container mx-auto px-4 relative">
            <div className="reveal-blur text-center mb-16">
              <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-4">Why Work at <span className="text-shimmer">FitGenius?</span></h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">We're not just building software — we're empowering a healthier world.</p>
            </div>
            <div className="stagger-children grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {perks.map((perk) => (
                <div key={perk.title} className="tilt-hover group p-6 rounded-2xl bg-card border border-border shadow-card hover:shadow-elevated transition-all duration-500">
                  <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <perk.icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-foreground mb-2">{perk.title}</h3>
                  <p className="text-sm text-muted-foreground">{perk.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team Image */}
        <section className="py-16 gradient-hero relative overflow-hidden">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-10 items-center">
              <div className="reveal-left">
                <div className="rounded-3xl border border-primary/20 bg-primary/5 p-6 sm:p-8 shadow-card">
                  <h3 className="font-display text-xl font-bold text-foreground mb-4">Who you’ll work with</h3>
                  <div className="space-y-3">
                    {[
                      { title: 'Senior Full-Stack Developer', department: 'Engineering', location: 'Pune (Hybrid)', type: 'Full-time', description: 'Build and scale the GymPoint platform with React, APIs, and modern cloud tooling.' },
                      { title: 'Product Designer (UI/UX)', department: 'Design', location: 'Pune (Hybrid)', type: 'Full-time', description: 'Craft clean, intuitive workflows for gym owners, trainers, and members.' },
                      { title: 'Customer Success Manager', department: 'Operations', location: 'Pune', type: 'Full-time', description: 'Onboard gyms, support teams, and drive adoption with measurable outcomes.' },
                    ].map((job) => (
                      <div key={job.title} className="rounded-2xl border border-border bg-background p-4">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">{job.department}</span>
                          <span className="text-xs text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full">{job.type}</span>
                          <span className="text-xs text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full">{job.location}</span>
                        </div>
                        <div className="font-semibold text-foreground">{job.title}</div>
                        <div className="text-sm text-muted-foreground">{job.description}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="reveal-right">
                <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
                  A Team That <span className="text-shimmer">Inspires</span>
                </h2>
                <p className="text-primary-foreground/60 mb-6 leading-relaxed">We're a diverse group of engineers, designers, fitness enthusiasts, and problem-solvers.</p>
                <div className="space-y-3">
                  {['30+ team members across India', 'Average age: 28 — young and dynamic', '60% engineers, 20% design, 20% ops', 'Quarterly team retreats & fitness challenges'].map((item) => (
                    <div key={item} className="flex items-center gap-3">
                      <Shield className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="text-primary-foreground/70 text-sm">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Open Positions */}
        <section id="openings" className="py-20 md:py-28 bg-background">
          <div className="container mx-auto px-4">
            <div className="reveal-scale text-center mb-16">
              <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-4">Open <span className="text-gradient">Positions</span></h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Find your perfect role and help us reshape the fitness industry.</p>
            </div>
            <div className="max-w-4xl mx-auto space-y-4">
              {openings.map((job, i) => (
                <div key={job.title} className="reveal-slide-up group p-6 rounded-2xl bg-card border border-border shadow-card hover:shadow-elevated hover:border-primary/30 transition-all duration-300" style={{ transitionDelay: `${i * 0.08}s` }}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">{job.department}</span>
                        <span className="text-xs text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full">{job.type}</span>
                      </div>
                      <h3 className="font-display text-xl font-semibold text-foreground mb-1">{job.title}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{job.description}</p>
                      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{job.type}</span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="shrink-0 group-hover:gradient-primary group-hover:border-0 group-hover:text-primary-foreground transition-all duration-300">
                      Apply Now <ArrowRight className="ml-1 w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 gradient-hero">
          <div className="container mx-auto px-4 text-center">
            <div className="reveal-zoom">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-4">Don't See Your Role?</h2>
              <p className="text-primary-foreground/60 max-w-xl mx-auto mb-8">We're always looking for talented people.</p>
              <Button size="lg" asChild className="gradient-primary border-0 text-primary-foreground rounded-xl shadow-neon">
                <Link to="/contact">Send Open Application <ArrowRight className="ml-2 w-4 h-4" /></Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
