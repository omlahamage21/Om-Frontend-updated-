import PublicLayout from '@/components/PublicLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { Building2, Shield, Crown, BarChart3, Workflow, Users, Headphones, ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const enterprisePillars = [
  {
    icon: Shield,
    title: 'Enterprise-Grade Security',
    description: 'Role-based access, data isolation, and audit-ready processes to meet enterprise requirements.',
  },
  {
    icon: Workflow,
    title: 'Operational Governance',
    description: 'Standardize policies, renewals, and billing workflows across teams with clear accountability.',
  },
  {
    icon: BarChart3,
    title: 'Executive Analytics',
    description: 'Board-ready reporting on revenue, retention, and utilization across all business units.',
  },
  {
    icon: Users,
    title: 'Multi-Team Enablement',
    description: 'Dedicated permissions for owners, finance, trainers, operations, and support teams.',
  },
];

const enterpriseCapabilities = [
  'Custom onboarding and rollout support',
  'Dedicated success and support channels',
  'Multi-branch data governance and reporting',
  'Compliance-ready audit trails and access logs',
  'Flexible integrations with existing systems',
  'Priority roadmap alignment for enterprise needs',
];

export default function Enterprise() {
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
              <Crown className="w-3.5 h-3.5" /> Enterprise
            </div>
            <h1 className="reveal-blur font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-4">
              Enterprise-Ready Fitness Operations
            </h1>
            <p className="reveal text-primary-foreground/60 text-base md:text-lg max-w-2xl mx-auto">
              Designed for large gym groups, fitness franchises, and corporate wellness operators who need governance, scale, and precision.
            </p>
          </div>
        </section>

        <section className="py-16 md:py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-10 items-center">
              <div className="reveal-left">
                <h2 className="font-display text-2xl md:text-4xl font-bold text-foreground mb-4">Built for Complex Operations</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  GymPoint Enterprise is tailored for organizations with multiple stakeholders, strict governance, and advanced reporting needs.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Standardize operations, unify reporting, and secure every layer while providing a premium experience to every member and trainer.
                </p>
              </div>
              <div className="reveal-right grid sm:grid-cols-2 gap-4">
                {enterprisePillars.map((pillar) => (
                  <div key={pillar.title} className="rounded-2xl border border-border bg-card p-5 shadow-card">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                      <pillar.icon className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-foreground mb-2">{pillar.title}</h3>
                    <p className="text-sm text-muted-foreground">{pillar.description}</p>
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
                <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-3">Enterprise Capabilities</h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">Infrastructure and service levels aligned with enterprise expectations.</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {enterpriseCapabilities.map((item) => (
                  <div key={item} className="reveal-right rounded-2xl border border-border bg-card p-4 flex items-start gap-3 shadow-card">
                    <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />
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
                Need an Enterprise Rollout Plan?
              </h2>
              <p className="text-primary-foreground/60 max-w-2xl mx-auto mb-6">
                Speak with our enterprise team to design a secure, scalable implementation tailored to your organization.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button asChild className="gradient-primary border-0 text-primary-foreground">
                  <Link to="/contact">Request a Demo <ArrowRight className="ml-2 w-4 h-4" /></Link>
                </Button>
                <Button asChild variant="outline" className="border-primary-foreground/20 text-black hover:bg-primary-foreground/10">
                  <Link to="/contact">Enterprise Support <Headphones className="ml-2 w-4 h-4" /></Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
