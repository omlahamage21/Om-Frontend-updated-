import PublicLayout from '@/components/PublicLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { FileText } from 'lucide-react';

const sections = [
  {
    title: '1. Acceptance of Terms',
    content: `By accessing or using FitGenius ("the Platform"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, you may not use the Platform.

These Terms apply to all users, including Master Admins, Gym Admins, Trainers, and Members. Additional terms may apply based on your subscription plan and role.`,
  },
  {
    title: '2. Description of Service',
    content: `FitGenius is a multi-tenant SaaS platform that provides:

• AI-powered diet and workout plan generation based on member health metrics.
• Member management with health tracking (BMI, BMR, calorie requirements).
• Membership plan creation, tracking, and expiry management.
• Payment tracking and revenue analytics.
• Inquiry and lead management system.
• Role-based dashboards for gym owners, trainers, and members.
• Multi-gym management for franchise operators.

The Platform is provided "as is" and we continuously improve features and functionality.`,
  },
  {
    title: '3. User Accounts & Registration',
    content: `• You must provide accurate, current, and complete information during registration.
• You are responsible for maintaining the confidentiality of your login credentials.
• You must notify us immediately of any unauthorized access to your account.
• One gym account corresponds to one subscription. Multi-gym management requires Enterprise plans.
• We reserve the right to suspend or terminate accounts that violate these Terms.
• Gym Admins are responsible for all data entered by their team (trainers, front desk staff) under their gym account.`,
  },
  {
    title: '4. Subscription Plans & Billing',
    content: `• FitGenius offers Basic (₹999/mo), Pro (₹2,499/mo), and Enterprise (custom) plans.
• All plans include a 14-day free trial. No credit card is required for the trial.
• Subscriptions auto-renew unless cancelled at least 24 hours before the renewal date.
• Prices are in Indian Rupees (INR) and are exclusive of applicable taxes (GST at 18%).
• Plan upgrades take effect immediately; downgrades take effect at the next billing cycle.
• We reserve the right to modify pricing with 30 days' advance notice to existing subscribers.
• Refunds are available within 7 days of purchase if no significant usage has occurred.`,
  },
  {
    title: '5. AI-Generated Content Disclaimer',
    content: `• AI-generated diet plans, workout plans, and supplement suggestions are for informational purposes only.
• They do NOT constitute medical advice, diagnosis, or treatment.
• Users should consult qualified healthcare professionals before starting any diet or exercise program.
• FitGenius is not liable for any health outcomes resulting from following AI-generated plans.
• AI plans are generated based on user-provided data; accuracy depends on the correctness of input data.
• Gym owners and trainers should review AI-generated plans before sharing with members.`,
  },
  {
    title: '6. Data Ownership & Multi-Tenancy',
    content: `• Gym Admins retain full ownership of all data entered into their gym account (members, payments, plans).
• FitGenius does not claim ownership of your gym's data.
• Upon subscription termination, gym data is retained for 30 days for potential reactivation, then permanently deleted upon request.
• Data export is available in CSV/PDF formats for all subscription plans.
• Multi-tenant isolation ensures no gym can access another gym's data.
• Master Admin (FitGenius platform team) has administrative access for support purposes only, subject to strict access controls and logging.`,
  },
  {
    title: '7. Acceptable Use Policy',
    content: `You agree NOT to:

• Use the Platform for any unlawful purpose or in violation of any laws.
• Upload false, misleading, or fraudulent health data.
• Attempt to access data belonging to other gym accounts.
• Reverse-engineer, decompile, or attempt to extract source code.
• Use automated scripts, bots, or scrapers to access the Platform.
• Resell, sublicense, or redistribute FitGenius services without authorization.
• Upload malicious code, viruses, or harmful content.
• Harass, abuse, or harm other users through the Platform.`,
  },
  {
    title: '8. Intellectual Property',
    content: `• The FitGenius Platform, including its design, code, logos, and brand identity, is owned by FitGenius Technologies Pvt. Ltd.
• AI algorithms, plan generation logic, and proprietary formulas are our intellectual property.
• Users are granted a limited, non-exclusive, non-transferable license to use the Platform during their active subscription.
• User-generated content (gym data, member information) remains the property of the respective users.
• The FitGenius name and logo are registered trademarks. Unauthorized use is prohibited.`,
  },
  {
    title: '9. Service Availability & SLA',
    content: `• We target 99.9% uptime for all paid subscription plans.
• Enterprise plans include a formal Service Level Agreement (SLA) with guaranteed response times.
• Planned maintenance windows are communicated at least 48 hours in advance.
• We are not liable for downtime caused by force majeure events, third-party service failures, or user-side network issues.
• In the event of extended outage (>24 hours), Enterprise customers may be eligible for service credits as defined in their SLA.`,
  },
  {
    title: '10. Limitation of Liability',
    content: `• FitGenius shall not be liable for indirect, incidental, special, consequential, or punitive damages.
• Our total liability for any claim shall not exceed the amount paid by you in the 12 months preceding the claim.
• We are not liable for losses arising from AI-generated content, third-party integrations, or user data inaccuracies.
• This limitation applies to the fullest extent permitted by applicable Indian law.`,
  },
  {
    title: '11. Termination',
    content: `• You may cancel your subscription at any time from your account settings.
• We may suspend or terminate accounts for violation of these Terms with prior notice.
• Upon termination, your access to the Platform ceases immediately.
• Data retention post-termination is governed by our Privacy Policy.
• Any outstanding payments remain due even after termination.`,
  },
  {
    title: '12. Governing Law & Disputes',
    content: `• These Terms are governed by the laws of India.
• Any disputes shall be subject to the exclusive jurisdiction of courts in Mumbai, Maharashtra.
• We encourage users to resolve disputes through our support team before pursuing legal action.
• For Enterprise customers, dispute resolution procedures are outlined in the individual service agreement.`,
  },
  {
    title: '13. Changes to Terms',
    content: `• We reserve the right to modify these Terms at any time.
• Material changes will be notified via email and in-app notification at least 14 days before taking effect.
• Continued use of the Platform after changes constitutes acceptance.
• The latest version of these Terms is always available at fitgenius.com/terms.`,
  },
  {
    title: '14. Contact Information',
    content: `For questions about these Terms, contact us:

• **Email**: legal@fitgenius.com
• **Address**: FitGenius Technologies Pvt. Ltd., Mumbai, Maharashtra, India
• **Support**: support@fitgenius.com
• **Phone**: +91 98765 43210`,
  },
];

export default function TermsOfService() {
  const revealRef = useScrollReveal();

  return (
    <PublicLayout>
      <div ref={revealRef}>
        <section className="relative overflow-hidden py-20 md:py-24">
          <div className="absolute inset-0 gradient-hero" />
          <div className="container mx-auto px-4 relative z-10 text-center">
            <div className="reveal inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-6">
              <FileText className="w-3.5 h-3.5" /> Legal
            </div>
            <h1 className="reveal font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-4">Terms of Service</h1>
            <p className="reveal text-primary-foreground/60">Last updated: February 24, 2026</p>
          </div>
        </section>

        <section className="py-16 md:py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto">
              <div className="reveal bg-card border border-border rounded-2xl p-8 md:p-12 shadow-card mb-8">
                <p className="text-muted-foreground leading-relaxed">
                  Welcome to FitGenius. These Terms of Service ("Terms") govern your use of the FitGenius AI-powered gym management platform operated by FitGenius Technologies Pvt. Ltd. Please read these Terms carefully before using our services.
                </p>
              </div>

              <div className="space-y-6">
                {sections.map((section, i) => (
                  <div key={i} className="reveal bg-card border border-border rounded-2xl p-8 shadow-card" style={{ transitionDelay: `${i * 0.03}s` }}>
                    <h2 className="font-display text-xl font-bold text-foreground mb-4">{section.title}</h2>
                    <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                      {section.content}
                    </div>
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
