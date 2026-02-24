import PublicLayout from '@/components/PublicLayout';
import { Brain, Heart, Shield, TrendingUp } from 'lucide-react';

const values = [
  { icon: Brain, title: 'AI-First Approach', description: 'We believe AI can revolutionize personalized fitness, making expert-level guidance accessible to everyone.' },
  { icon: Heart, title: 'Health Focused', description: 'Every feature is designed with member health outcomes in mind, from BMI tracking to smart nutrition plans.' },
  { icon: Shield, title: 'Data Security', description: 'Multi-tenant architecture ensures complete data isolation. Your gym data stays yours.' },
  { icon: TrendingUp, title: 'Scalable Growth', description: 'From a single gym to a franchise chain, FitGenius scales seamlessly with your business.' },
];

export default function About() {
  return (
    <PublicLayout>
      <section className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-6">
              About <span className="text-gradient">FitGenius</span>
            </h1>
            <p className="text-lg text-muted-foreground">
              We're building the future of gym management — where artificial intelligence meets fitness expertise to transform how gyms operate and how members achieve their health goals.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-20">
            {values.map((v, i) => (
              <div key={v.title} className="flex gap-4 p-6 rounded-xl bg-card border border-border shadow-card animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                  <v.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground mb-1">{v.title}</h3>
                  <p className="text-sm text-muted-foreground">{v.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="max-w-3xl mx-auto bg-accent/50 rounded-2xl p-8 md:p-12 text-center">
            <h2 className="font-display text-2xl font-bold text-foreground mb-4">Our Mission</h2>
            <p className="text-muted-foreground leading-relaxed">
              To empower gym owners with intelligent tools that automate operations, personalize member experiences through AI, and drive sustainable business growth. We envision a world where every gym, regardless of size, has access to enterprise-grade technology.
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
