import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BarChart3, Brain, CreditCard, Shield, Sparkles, Users } from 'lucide-react';
import PublicLayout from '@/components/PublicLayout';
import { Button } from '@/components/ui/button';
import { services } from '@/data/services';

const iconById = {
  'ai-diet': Brain,
  'member-management': Users,
  'payment-billing': CreditCard,
  'analytics-dashboard': BarChart3,
  'multi-tenant-security': Shield,
  'inquiry-management': Sparkles,
} as const;

export default function ServiceDetail() {
  const { id } = useParams();
  const service = services.find((item) => item.id === id);

  if (!service) {
    return (
      <PublicLayout>
        <section className="min-h-[70vh] flex items-center">
          <div className="container mx-auto px-4 text-center">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">Service not found</h1>
            <p className="text-muted-foreground mb-8">The service you are looking for does not exist.</p>
            <Button asChild>
              <Link to="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Link>
            </Button>
          </div>
        </section>
      </PublicLayout>
    );
  }

  const Icon = iconById[service.id as keyof typeof iconById] ?? Sparkles;

  return (
    <PublicLayout>
      <section className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <Button variant="ghost" asChild className="mb-6">
            <Link to="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
          </Button>

          <div className="rounded-2xl bg-card border border-border shadow-card p-8 md:p-10">
            <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center mb-6 shadow-lg">
              <Icon className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-4">{service.title}</h1>
            <p className="text-muted-foreground text-lg leading-relaxed mb-8">{service.description}</p>

            <div className="pt-6 border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="text-sm text-muted-foreground">Want to explore another feature?</p>
              <Button asChild>
                <Link to="/">
                  View all services
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
