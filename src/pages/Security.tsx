import PublicLayout from '@/components/PublicLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { Shield, Lock, Server, Key, Eye, Activity, FileCheck2, ArrowRight, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const safeguards = [
  {
    icon: Lock,
    title: 'Data Encryption',
    description: 'TLS encryption in transit and secure storage practices to keep sensitive data protected.',
  },
  {
    icon: Key,
    title: 'Access Control',
    description: 'Role-based access and tenant isolation prevent cross-gym data exposure.',
  },
  {
    icon: Server,
    title: 'Infrastructure Security',
    description: 'Hardened cloud infrastructure, rate limiting, and monitoring across services.',
  },
  {
    icon: Eye,
    title: 'Audit & Visibility',
    description: 'Operational visibility with secure logs, monitoring, and alerting for unusual activity.',
  },
];

const commitments = [
  'Strict multi-tenant data isolation for every gym.',
  'Least-privilege access for teams and administrators.',
  'Secure authentication with hashed passwords and token-based access.',
  'Continuous monitoring and incident response readiness.',
  'Privacy-first handling of AI-generated and health-related data.',
  'Compliance-aware workflows aligned with Indian data protection practices.',
];

export default function Security() {
  const revealRef = useScrollReveal();

  return (
    <PublicLayout>
      <div ref={revealRef}>
        <section className="relative overflow-hidden py-20 md:py-28">
          <div className="absolute inset-0 gradient-hero" />
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-16 left-[18%] w-60 h-60 bg-primary/15 rounded-full blur-[120px] floating" data-parallax="0.15" />
            <div className="absolute bottom-16 right-[15%] w-80 h-80 bg-secondary/10 rounded-full blur-[140px] floating-delayed" data-parallax="-0.1" />
          </div>
          <div className="container mx-auto px-4 relative z-10 text-center">
            <div className="reveal-scale inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-6">
              <Shield className="w-3.5 h-3.5" /> Security
            </div>
            <h1 className="reveal-blur font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-4">
              Security You Can Trust
            </h1>
            <p className="reveal text-primary-foreground/60 text-base md:text-lg max-w-2xl mx-auto">
              GymPoint is built with security-first principles, protecting gym data, member privacy, and operational integrity.
            </p>
          </div>
        </section>

        <section className="py-16 md:py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-10 items-center">
              <div className="reveal-left">
                <h2 className="font-display text-2xl md:text-4xl font-bold text-foreground mb-4">Security at Every Layer</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  From authentication to data storage, GymPoint applies security controls aligned with modern SaaS best practices.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Our multi-tenant architecture ensures your gym data remains isolated, while layered access controls keep operations safe.
                </p>
              </div>
              <div className="reveal-right grid sm:grid-cols-2 gap-4">
                {safeguards.map((safeguard) => (
                  <div key={safeguard.title} className="rounded-2xl border border-border bg-card p-5 shadow-card">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                      <safeguard.icon className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-foreground mb-2">{safeguard.title}</h3>
                    <p className="text-sm text-muted-foreground">{safeguard.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 md:py-20 bg-muted/30 border-y border-border">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <div className="reveal text-center mb-10">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-3">Our Security Commitments</h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">A clear checklist of how we protect your business.</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {commitments.map((item) => (
                  <div key={item} className="reveal-right rounded-2xl border border-border bg-card p-4 flex items-start gap-3 shadow-card">
                    <FileCheck2 className="w-5 h-5 text-primary mt-0.5" />
                    <p className="text-sm text-foreground">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 md:py-20 gradient-hero relative overflow-hidden">
          <div className="absolute inset-0 mesh-gradient opacity-30" />
          <div className="container mx-auto px-4 relative z-10 text-center">
            <div className="reveal-zoom">
              <h2 className="font-display text-2xl md:text-4xl font-bold text-primary-foreground mb-4">
                Need Security or Compliance Details?
              </h2>
              <p className="text-primary-foreground/60 max-w-2xl mx-auto mb-6">
                Reach our team for compliance questionnaires, security docs, or a tailored security walkthrough.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button asChild className="gradient-primary border-0 text-primary-foreground">
                  <Link to="/contact">Contact Security <ArrowRight className="ml-2 w-4 h-4" /></Link>
                </Button>
                <Button asChild variant="outline" className="border-primary-foreground/20 text-black hover:bg-primary-foreground/10">
                  <Link to="/contact">Request Docs <Mail className="ml-2 w-4 h-4" /></Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
