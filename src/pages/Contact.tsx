import PublicLayout from '@/components/PublicLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Mail, Phone, MapPin, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { useState } from 'react';

const faqs = [
  { q: 'What is FitGenius?', a: 'FitGenius is an AI-powered gym management SaaS platform that helps gym owners manage members, generate personalized diet and workout plans, track payments, and grow their business.' },
  { q: 'How does the AI plan generation work?', a: 'Members enter their health stats and our AI generates a personalized 7-day diet plan, workout plan, and supplement suggestions.' },
  { q: 'Can I manage multiple gyms?', a: 'Yes! Our Enterprise plan supports multi-gym management with isolated data per gym.' },
  { q: 'Is my data secure?', a: 'Absolutely. We use JWT authentication, bcrypt password hashing, role-based access control, and multi-tenant data isolation.' },
  { q: 'Do you offer a free trial?', a: 'Yes, all plans come with a 14-day free trial. No credit card required.' },
];

export default function Contact() {
  const revealRef = useScrollReveal();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <PublicLayout>
      <div ref={revealRef}>
        {/* Hero */}
        <section className="relative overflow-hidden py-24 md:py-28">
          <div className="absolute inset-0 gradient-hero" />
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-20 left-[20%] w-72 h-72 bg-primary/15 rounded-full blur-[120px] floating" data-parallax="0.15" />
          </div>
          <div className="container mx-auto px-4 relative z-10 text-center">
            <div className="reveal-scale inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-6">
              <Sparkles className="w-3.5 h-3.5" /> Contact Us
            </div>
            <h1 className="reveal-blur font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-4">
              Get in <span className="text-shimmer">Touch</span>
            </h1>
            <p className="reveal text-lg text-primary-foreground/60 max-w-2xl mx-auto">
              Have questions? We'd love to hear from you. Send us a message and we'll respond within 24 hours.
            </p>
          </div>
        </section>

        <section className="py-20 md:py-28 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
              {/* Contact Form */}
              <div className="reveal-left bg-card border border-border rounded-2xl p-8 shadow-card">
                <h2 className="font-display text-2xl font-bold text-foreground mb-6">Send a Message</h2>
                <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input placeholder="Your Name" className="bg-background" />
                    <Input placeholder="Phone Number" className="bg-background" />
                  </div>
                  <Input placeholder="Email Address" type="email" className="bg-background" />
                  <Textarea placeholder="Your Message" rows={5} className="bg-background resize-none" />
                  <Button className="w-full gradient-primary border-0 text-primary-foreground">Send Message</Button>
                </form>
              </div>

              {/* Contact Info + Map */}
              <div className="space-y-6">
                <div className="reveal-right bg-card border border-border rounded-2xl p-8 shadow-card space-y-5">
                  <h2 className="font-display text-2xl font-bold text-foreground mb-2">Contact Info</h2>
                  <div className="flex items-start gap-3"><Mail className="w-5 h-5 text-primary mt-0.5" /><div><p className="text-sm font-medium text-foreground">Email</p><p className="text-sm text-muted-foreground">support@fitgenius.com</p></div></div>
                  <div className="flex items-start gap-3"><Phone className="w-5 h-5 text-primary mt-0.5" /><div><p className="text-sm font-medium text-foreground">Phone</p><p className="text-sm text-muted-foreground">+91 98765 43210</p></div></div>
                  <div className="flex items-start gap-3"><MapPin className="w-5 h-5 text-primary mt-0.5" /><div><p className="text-sm font-medium text-foreground">Address</p><p className="text-sm text-muted-foreground">Mumbai, Maharashtra, India</p></div></div>
                </div>
                <div className="reveal-scale rounded-2xl overflow-hidden border border-border h-[220px]">
                  <iframe title="Location" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d241317.11609823277!2d72.74109995709657!3d19.08219783958221!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c6306644edc1%3A0x5da4ed8f8d648c69!2sMumbai%2C%20Maharashtra!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin" width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" />
                </div>
              </div>
            </div>

            {/* FAQ */}
            <div className="max-w-3xl mx-auto mt-20">
              <h2 className="reveal-blur font-display text-3xl font-bold text-foreground text-center mb-8">Frequently Asked Questions</h2>
              <div className="space-y-3">
                {faqs.map((faq, i) => (
                  <div key={i} className="reveal bg-card border border-border rounded-xl overflow-hidden" style={{ transitionDelay: `${i * 0.05}s` }}>
                    <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between p-5 text-left">
                      <span className="font-medium text-foreground">{faq.q}</span>
                      {openFaq === i ? <ChevronUp className="w-5 h-5 text-muted-foreground shrink-0" /> : <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0" />}
                    </button>
                    {openFaq === i && <div className="px-5 pb-5 text-sm text-muted-foreground">{faq.a}</div>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
