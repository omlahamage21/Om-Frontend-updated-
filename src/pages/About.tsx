import PublicLayout from '@/components/PublicLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import {
  Brain,
  Heart,
  Shield,
  TrendingUp,
  Users,
  Globe,
  Award,
  ArrowRight,
  Zap,
  Building2,
  MapPin,
  Code2,
  Target,
  Mail,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const values = [
  { icon: Brain, title: 'AI-First Approach', description: 'We believe AI can revolutionize personalized fitness, making expert-level guidance accessible to everyone.', color: 'from-primary to-emerald-400' },
  { icon: Heart, title: 'Health Focused', description: 'Every feature is designed with member health outcomes in mind, from BMI tracking to smart nutrition plans.', color: 'from-rose-500 to-pink-400' },
  { icon: Shield, title: 'Data Security', description: 'Multi-tenant architecture ensures complete data isolation. Your gym data stays yours — always.', color: 'from-secondary to-blue-400' },
  { icon: TrendingUp, title: 'Scalable Growth', description: 'From a single gym to a franchise chain, GymPoint scales seamlessly with your business.', color: 'from-amber-500 to-orange-400' },
  { icon: Users, title: 'Community Driven', description: 'Built by fitness enthusiasts for fitness entrepreneurs. We understand the gym business inside out.', color: 'from-purple-500 to-violet-400' },
  { icon: Globe, title: 'India-First, Global Ready', description: 'Designed for the Indian fitness market with support for INR, regional preferences, and local compliance.', color: 'from-cyan-500 to-teal-400' },
];

const stats = [
  { value: '500+', label: 'Gyms Trust Us' },
  { value: '50K+', label: 'Active Members' },
  { value: '1M+', label: 'AI Plans Generated' },
  { value: '15+', label: 'Cities in India' },
];

const rudranshServices = [
  { icon: Code2, title: 'Product & Software Engineering', description: 'End-to-end product development — from architecture and backend systems to scalable cloud deployments and modern web applications.' },
  { icon: Shield, title: 'Security & Compliance', description: 'Enterprise-grade security, data isolation, and practices aligned with Indian data and privacy requirements.' },
  { icon: TrendingUp, title: 'SaaS & Cloud', description: 'Building and operating reliable SaaS products with a focus on uptime, performance, and long-term maintainability.' },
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
                <Award className="w-3.5 h-3.5" /> Our Story
              </div>
              <h1 className="reveal-blur font-display text-3xl sm:text-4xl md:text-6xl font-bold text-primary-foreground mb-6">
                About <span className="text-shimmer">GymPoint</span>
              </h1>
              <p className="reveal text-base sm:text-lg md:text-xl text-primary-foreground/60 leading-relaxed px-2">
                We're building the future of gym management — where artificial intelligence meets fitness expertise to transform how gyms operate and how members achieve their health goals.
              </p>
            </div>
          </div>
        </section>

        <section className="relative -mt-12 z-20">
          <div className="container mx-auto px-4">
            <div className="reveal-flip glass-card rounded-2xl p-6 md:p-8 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-4xl mx-auto">
              {stats.map((s) => (
                <div key={s.label} className="text-center">
                  <div className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">{s.value}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 md:py-28 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center max-w-5xl mx-auto">
              <div className="reveal-left rounded-2xl overflow-hidden shadow-2xl magnetic-hover">
                <img src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=700&q=80" alt="Modern gym interior" className="w-full h-[250px] sm:h-[350px] md:h-[400px] object-cover" loading="lazy" />
              </div>
              <div className="reveal-right">
                <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4 md:mb-6">Born from <span className="text-gradient">Real Struggle</span></h2>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4">GymPoint was founded in 2026 when our team — software engineers and gym enthusiasts — realized that most gym management tools were outdated, expensive, and disconnected from the modern fitness experience.</p>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4">Managing 200+ members using spreadsheets, WhatsApp groups, and manual follow-ups. Diet plans were generic PDFs. Payment tracking was a nightmare.</p>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">So we built GymPoint — an AI-powered, all-in-one platform that automates everything from personalized health plans to payment reminders.</p>
              </div>
            </div>
          </div>
        </section>

        {/* About Rudransh Infotech Private Limited — detailed section */}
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
                  A product-focused software company based in India, building reliable and scalable technology for businesses.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8 md:gap-10 items-start mb-12 md:mb-16">
                <div className="reveal-left space-y-6">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
                      <Target className="w-5 h-5 text-primary" /> Who We Are
                    </h3>
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                      <strong className="text-foreground">Rudransh Infotech Private Limited</strong> is an Indian technology company that designs, develops, and operates software products. We specialise in building SaaS platforms, cloud-native applications, and AI-powered tools that solve real problems for Indian businesses and their customers.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-primary" /> Location
                    </h3>
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                      Headquartered in India, we serve clients and product users across the country and are built for the Indian market — from local compliance and currency (INR) to language and support preferences.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-foreground mb-2">Vision & Mission</h3>
                    <ul className="space-y-2 text-sm sm:text-base text-muted-foreground">
                      <li><span className="font-semibold text-foreground">Vision:</span> Empower Indian businesses with intelligent, secure, and well-designed software that scales with their growth.</li>
                      <li><span className="font-semibold text-foreground">Mission:</span> Deliver reliable, AI-powered products that reduce manual work, improve efficiency, and help organisations serve their users better.</li>
                    </ul>
                  </div>
                </div>
                <div className="reveal-right">
                  <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-card h-full">
                    <h3 className="font-display text-lg md:text-xl font-semibold text-foreground mb-4">
                      What We Do
                    </h3>
                    <p className="text-sm text-muted-foreground mb-6">
                      We offer end-to-end product engineering and ongoing support for SaaS and cloud-based applications, with a strong emphasis on security, scalability, and long-term maintainability.
                    </p>
                    <ul className="space-y-4">
                      {rudranshServices.map((s) => (
                        <li key={s.title} className="flex gap-3">
                          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                            <s.icon className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-foreground text-sm md:text-base">{s.title}</h4>
                            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">{s.description}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="reveal-flip rounded-2xl bg-card border border-border p-6 md:p-8 shadow-card">
                <h3 className="font-display text-lg md:text-xl font-semibold text-foreground mb-3">
                  Our Role in GymPoint
                </h3>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4">
                  GymPoint is engineered and maintained by <strong className="text-foreground">Rudransh Infotech Private Limited</strong>. We own the full product lifecycle: architecture, development, security, deployment, and continuous improvement. Our goal is to make world-class fitness technology accessible to every gym owner in India — from neighbourhood studios to national chains — with reliable infrastructure and dedicated support.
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

        <section className="py-16 md:py-28 gradient-hero relative overflow-hidden">
          <div className="absolute inset-0 mesh-gradient opacity-30" />
          <div className="container mx-auto px-4 relative">
            <div className="reveal-blur text-center mb-10 md:mb-16">
              <h2 className="font-display text-2xl sm:text-3xl md:text-5xl font-bold text-primary-foreground mb-4">Our <span className="text-shimmer">Core Values</span></h2>
              <p className="text-primary-foreground/60 text-base md:text-lg max-w-2xl mx-auto px-2">The principles that guide every decision we make.</p>
            </div>
            <div className="stagger-children grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 max-w-5xl mx-auto">
              {values.map((v) => (
                <div key={v.title} className="tilt-hover group p-5 md:p-7 rounded-2xl bg-card/10 backdrop-blur-sm border border-primary-foreground/10 hover:border-primary/30 transition-all duration-500">
                  <div className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-gradient-to-br ${v.color} flex items-center justify-center mb-4 md:mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <v.icon className="w-6 h-6 md:w-7 md:h-7 text-primary-foreground" />
                  </div>
                  <h3 className="font-display text-base md:text-lg font-semibold text-primary-foreground mb-2">{v.title}</h3>
                  <p className="text-xs sm:text-sm text-primary-foreground/60">{v.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 md:py-20 gradient-hero relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-10 right-[20%] w-64 h-64 bg-primary/10 rounded-full blur-[100px]" data-parallax="0.15" />
          </div>
          <div className="container mx-auto px-4 relative z-10 text-center">
            <div className="reveal-zoom">
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-primary-foreground mb-4 md:mb-6">Our Mission</h2>
              <p className="text-primary-foreground/60 text-base md:text-lg max-w-2xl mx-auto mb-6 md:mb-8 leading-relaxed px-2">
                To empower gym owners with intelligent tools that automate operations, personalize member experiences through AI, and drive sustainable business growth.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center px-4">
                <Button size="lg" asChild className="gradient-primary border-0 text-primary-foreground rounded-xl shadow-neon w-full sm:w-auto">
                  <Link to="/register">Join Us Today <ArrowRight className="ml-2 w-4 h-4" /></Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10 rounded-xl w-full sm:w-auto">
                  <Link to="/contact">Contact Us <Zap className="ml-2 w-4 h-4" /></Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
