import PublicLayout from '@/components/PublicLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { FileText } from 'lucide-react';

const sections = [
  { title: '1. Acceptance of Terms', content: `By accessing or using FitGenius ("the Platform"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, you may not use the Platform.\n\nThese Terms apply to all users, including Master Admins, Gym Admins, Trainers, and Members.` },
  { title: '2. Description of Service', content: `FitGenius is a multi-tenant SaaS platform that provides:\n\n• AI-powered diet and workout plan generation based on member health metrics.\n• Member management with health tracking (BMI, BMR, calorie requirements).\n• Membership plan creation, tracking, and expiry management.\n• Payment tracking and revenue analytics.\n• Inquiry and lead management system.\n• Role-based dashboards for gym owners, trainers, and members.\n• Multi-gym management for franchise operators.` },
  { title: '3. User Accounts & Registration', content: `• You must provide accurate, current, and complete information during registration.\n• You are responsible for maintaining the confidentiality of your login credentials.\n• You must notify us immediately of any unauthorized access to your account.\n• We reserve the right to suspend or terminate accounts that violate these Terms.` },
  { title: '4. Subscription Plans & Billing', content: `• FitGenius offers Basic (₹999/mo), Pro (₹2,499/mo), and Enterprise (custom) plans.\n• All plans include a 14-day free trial. No credit card is required.\n• Subscriptions auto-renew unless cancelled at least 24 hours before renewal.\n• Prices are in INR and exclusive of applicable taxes (GST at 18%).` },
  { title: '5. AI-Generated Content Disclaimer', content: `• AI-generated diet plans, workout plans, and supplement suggestions are for informational purposes only.\n• They do NOT constitute medical advice, diagnosis, or treatment.\n• Users should consult qualified healthcare professionals before starting any diet or exercise program.\n• FitGenius is not liable for any health outcomes resulting from following AI-generated plans.` },
  { title: '6. Data Ownership & Multi-Tenancy', content: `• Gym Admins retain full ownership of all data entered into their gym account.\n• FitGenius does not claim ownership of your gym's data.\n• Upon subscription termination, gym data is retained for 30 days for reactivation.\n• Data export is available in CSV/PDF formats for all plans.` },
  { title: '7. Acceptable Use Policy', content: `You agree NOT to:\n\n• Use the Platform for any unlawful purpose.\n• Upload false, misleading, or fraudulent health data.\n• Attempt to access data belonging to other gym accounts.\n• Reverse-engineer, decompile, or extract source code.\n• Use automated scripts, bots, or scrapers.` },
  { title: '8. Intellectual Property', content: `• The FitGenius Platform, including its design, code, logos, and brand identity, is owned by FitGenius Technologies Pvt. Ltd.\n• Users are granted a limited, non-exclusive, non-transferable license to use the Platform during their active subscription.` },
  { title: '9. Service Availability & SLA', content: `• We target 99.9% uptime for all paid subscription plans.\n• Enterprise plans include a formal Service Level Agreement (SLA).\n• Planned maintenance is communicated at least 48 hours in advance.` },
  { title: '10. Limitation of Liability', content: `• FitGenius shall not be liable for indirect, incidental, special, consequential, or punitive damages.\n• Our total liability shall not exceed the amount paid by you in the 12 months preceding the claim.` },
  { title: '11. Termination', content: `• You may cancel your subscription at any time.\n• We may suspend or terminate accounts for violation of these Terms.\n• Data retention post-termination is governed by our Privacy Policy.` },
  { title: '12. Governing Law & Disputes', content: `• These Terms are governed by the laws of India.\n• Any disputes shall be subject to the exclusive jurisdiction of courts in Mumbai, Maharashtra.` },
  { title: '13. Changes to Terms', content: `• We reserve the right to modify these Terms at any time.\n• Material changes will be notified via email at least 14 days before taking effect.` },
  { title: '14. Contact Information', content: `For questions about these Terms:\n\n• **Email**: legal@fitgenius.com\n• **Address**: FitGenius Technologies Pvt. Ltd., Mumbai, Maharashtra, India\n• **Support**: support@fitgenius.com\n• **Phone**: +91 98765 43210` },
];

export default function TermsOfService() {
  const revealRef = useScrollReveal();

  return (
    <PublicLayout>
      <div ref={revealRef}>
        <section className="relative overflow-hidden py-20 md:py-24">
          <div className="absolute inset-0 gradient-hero" />
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute bottom-10 right-[25%] w-72 h-72 bg-secondary/10 rounded-full blur-[120px] floating" data-parallax="0.1" />
          </div>
          <div className="container mx-auto px-4 relative z-10 text-center">
            <div className="reveal-scale inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-6">
              <FileText className="w-3.5 h-3.5" /> Legal
            </div>
            <h1 className="reveal-blur font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-4">Terms of Service</h1>
            <p className="reveal text-primary-foreground/60">Last updated: February 24, 2026</p>
          </div>
        </section>

        <section className="py-16 md:py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto">
              <div className="reveal-flip bg-card border border-border rounded-2xl p-8 md:p-12 shadow-card mb-8">
                <p className="text-muted-foreground leading-relaxed">
                  Welcome to FitGenius. These Terms of Service ("Terms") govern your use of the FitGenius AI-powered gym management platform. Please read these Terms carefully before using our services.
                </p>
              </div>
              <div className="space-y-6">
                {sections.map((section, i) => (
                  <div key={i} className="reveal bg-card border border-border rounded-2xl p-8 shadow-card" style={{ transitionDelay: `${i * 0.04}s` }}>
                    <h2 className="font-display text-xl font-bold text-foreground mb-4">{section.title}</h2>
                    <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{section.content}</div>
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
