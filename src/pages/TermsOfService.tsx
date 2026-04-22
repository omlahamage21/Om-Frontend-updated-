import PublicLayout from '@/components/PublicLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { FileText } from 'lucide-react';

function formatContent(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>
    ) : (
      part
    )
  );
}

const sections = [
  {
    title: '1. Acceptance of Terms',
    content: `By accessing, registering for, or using the GymPoint platform, website, applications, or API (collectively, the "Service"), you agree to be bound by these Terms of Service ("Terms"). If you are using the Service on behalf of an organization (e.g., a gym or company), you represent that you have the authority to bind that organization to these Terms.

If you do not agree to these Terms, you must not access or use the Service. We may update these Terms from time to time; your continued use after the effective date of changes constitutes acceptance of the revised Terms.`,
  },
  {
    title: '2. Description of Service',
    content: `GymPoint is a multi-tenant software-as-a-service (SaaS) platform that provides:

• **Gym and member management** – Member profiles, health metrics, membership plans, and expiry tracking.

• **AI-powered features** – Diet plans, workout plans, BMI/BMR and calorie calculations, and related recommendations generated from member-provided data.

• **Billing and operations** – Payment tracking, revenue analytics, inquiry and lead management, and support ticket handling.

• **Role-based access** – Dashboards and permissions for Master Admins, Gym Admins, Trainers, and Members.

• **Multi-gym support** – For franchise or multi-location operators, with strict data isolation between gyms.

The Service is provided subject to these Terms and our Privacy Policy. We may add, change, or discontinue features with reasonable notice where practicable.`,
  },
  {
    title: '3. Eligibility and Account Registration',
    content: `You must be at least 18 years old and capable of forming a binding contract to use the Service. By registering, you agree to:

• Provide **accurate, current, and complete** information and to update it as needed.

• Maintain the **confidentiality** of your account credentials and accept responsibility for all activity under your account.

• Notify us **promptly** of any unauthorized access or breach of security.

We reserve the right to refuse service, suspend, or terminate accounts that violate these Terms or that we reasonably believe pose a risk to the Service or other users.`,
  },
  {
    title: '4. Subscription Plans and Billing',
    content: `**Plans:** GymPoint may offer subscription plans (e.g., Basic, Pro, Enterprise) with different features and limits. Plan details, pricing, and billing cycles are as described at the time of sign-up or on our pricing page.

**Trial:** We may offer a free trial period. Unless otherwise stated, no payment is required during the trial. You may be required to add payment details before the trial ends to continue the Service.

**Fees and taxes:** Fees are in Indian Rupees (INR) unless otherwise stated. You are responsible for any applicable taxes (including GST). All fees are non-refundable except as required by law or as explicitly stated in our refund policy.

**Renewal:** Subscriptions typically renew automatically at the end of each billing period unless you cancel before the renewal date. We will charge the payment method on file unless you update or cancel in accordance with our instructions.

**Price changes:** We may change prices with at least 30 days’ notice. Continued use after the effective date of a price change constitutes acceptance.`,
  },
  {
    title: '5. Acceptable Use',
    content: `You agree to use the Service only for lawful purposes and in accordance with these Terms. You must **not**:

• Use the Service in any way that violates applicable laws or regulations.

• Upload, store, or transmit false, misleading, or fraudulent data, or data that infringes or violates the rights of others.

• Attempt to gain unauthorized access to the Service, other accounts, or our systems (including scraping, probing, or bypassing security measures).

• Reverse-engineer, decompile, disassemble, or attempt to derive source code from the Service, except to the extent permitted by applicable law.

• Use automated scripts, bots, or scrapers without our prior written consent.

• Resell, sublicense, or commercially exploit the Service in a manner not permitted by your plan or by us in writing.

• Use the Service to send spam, malware, or harmful content, or to interfere with the integrity or availability of the Service.

We may suspend or terminate your access and report to authorities if we reasonably believe you have violated these terms.`,
  },
  {
    title: '6. Data Ownership and Your Data',
    content: `**Your data:** You retain ownership of the data you submit to the Service ("Your Data"). We do not claim ownership of Your Data.

**License to us:** You grant us a worldwide, non-exclusive, royalty-free license to use, store, process, and display Your Data solely to provide, operate, and improve the Service, and to comply with legal obligations. This includes the right to use third-party service providers (e.g., hosting, AI) under confidentiality and security commitments.

**Multi-tenancy:** Your Data is isolated by tenant (e.g., gym). We do not use Your Data to train models or improve products for other customers in a way that identifies you or your gym, except as permitted by our Privacy Policy or with your consent.

**After termination:** We may retain Your Data for a limited period after account closure for backup, audit, or legal compliance, after which we will delete or anonymize it in accordance with our data retention policy.`,
  },
  {
    title: '7. AI-Generated Content Disclaimer',
    content: `**Not professional advice:** AI-generated diet plans, workout plans, supplement suggestions, and other health-related outputs are for **informational and support purposes only**. They do **not** constitute medical, nutritional, or fitness advice, diagnosis, or treatment.

**No guarantee of outcomes:** We do not guarantee any particular health, fitness, or other outcome from following AI-generated or other content in the Service. Users should consult qualified healthcare or fitness professionals before starting or changing any diet or exercise program.

**Liability:** To the fullest extent permitted by law, GymPoint is not liable for any injury, loss, or damage arising from reliance on AI-generated or user-generated content in the Service.`,
  },
  {
    title: '8. Intellectual Property',
    content: `**Our rights:** The Service, including its software, design, text, graphics, logos, and branding, is owned by Rudransh Infotech Private Limited and is protected by copyright, trademark, and other intellectual property laws.

**License to you:** Subject to your compliance with these Terms and your subscription, we grant you a limited, non-exclusive, non-transferable, revocable license to access and use the Service for your internal business or personal use in accordance with your plan.

**Restrictions:** You may not copy, modify, distribute, sell, or create derivative works of the Service (or any part of it) without our prior written consent.`,
  },
  {
    title: '9. Confidentiality',
    content: `You agree to keep confidential any non-public information we provide (e.g., API keys, technical documentation) and not to disclose it to third parties except as necessary to use the Service in compliance with these Terms. We will treat Your Data in accordance with our Privacy Policy and applicable law.`,
  },
  {
    title: '10. Service Availability and Support',
    content: `**Availability:** We strive to maintain high availability but do not guarantee uninterrupted access. We may perform maintenance with reasonable notice where practicable. Planned maintenance will be communicated in advance when possible.

**SLA:** Certain plans may include a formal Service Level Agreement (SLA) with uptime commitments and remedies. Your SLA (if any) is set out in your order or plan documentation.

**Support:** Support is provided in accordance with your plan (e.g., email, in-app tickets). We will use reasonable efforts to respond within our published support hours and response targets.`,
  },
  {
    title: '11. Limitation of Liability',
    content: `**Exclusion of indirect damages:** To the maximum extent permitted by applicable law, GymPoint and its affiliates, officers, directors, employees, and agents shall not be liable for any indirect, incidental, special, consequential, or punitive damages (including loss of profits, data, goodwill, or business opportunity) arising out of or related to the Service or these Terms, even if advised of the possibility of such damages.

**Cap:** Our total aggregate liability for any claims arising out of or related to the Service or these Terms shall not exceed the amount you paid us in the **12 months** preceding the event giving rise to the claim (or, if no fees were paid, one hundred United States dollars (USD 100)).

**Basis:** These limitations apply regardless of the theory of liability (contract, tort, negligence, strict liability, or otherwise) and even if a remedy fails of its essential purpose. Some jurisdictions do not allow certain exclusions or limitations; in such cases, our liability is limited to the maximum extent permitted by law.`,
  },
  {
    title: '12. Indemnification',
    content: `You agree to indemnify, defend, and hold harmless GymPoint and its affiliates, officers, directors, employees, and agents from and against any claims, damages, losses, liabilities, costs, and expenses (including reasonable attorneys’ fees) arising out of or related to: (a) your use of the Service; (b) Your Data or your violation of any third-party rights; (c) your breach of these Terms; or (d) any dispute between you and another user or third party in connection with the Service. We will notify you of any such claim and may assume the defense at your expense if you do not promptly assume and conduct the defense.`,
  },
  {
    title: '13. Termination',
    content: `**By you:** You may cancel your subscription or close your account at any time through the account settings or by contacting us. Cancellation will take effect at the end of the current billing period unless we agree otherwise.

**By us:** We may suspend or terminate your access to the Service immediately, with or without notice, if you breach these Terms, if we are required to do so by law, or if we discontinue the Service or your plan. We may also suspend access for non-payment or for operational or security reasons.

**Effect of termination:** Upon termination, your right to use the Service ceases. We may retain and use Your Data as described in Section 6 and in our Privacy Policy. Provisions that by their nature should survive (including limitations of liability, indemnification, and dispute resolution) will survive termination.`,
  },
  {
    title: '14. Governing Law and Disputes',
    content: `**Governing law:** These Terms are governed by the laws of India, without regard to conflict of law principles.

  **Jurisdiction:** Any dispute, claim, or controversy arising out of or relating to these Terms or the Service shall be subject to the **exclusive jurisdiction** of the courts in Pune, Maharashtra, India. You consent to personal jurisdiction in such courts.

**Informal resolution:** Before initiating any formal proceeding, you agree to contact us and attempt to resolve the dispute informally. We will do the same.`,
  },
  {
    title: '15. General',
    content: `**Entire agreement:** These Terms, together with our Privacy Policy and any order or plan-specific terms, constitute the entire agreement between you and GymPoint regarding the Service and supersede any prior agreements.

**Severability:** If any provision is held invalid or unenforceable, the remaining provisions will remain in effect.

**Waiver:** Our failure to enforce any right or provision is not a waiver of that right or provision.

**Assignment:** You may not assign or transfer these Terms or your account without our written consent. We may assign our rights and obligations without restriction.

**Force majeure:** We are not liable for failure or delay due to causes beyond our reasonable control (e.g., acts of God, war, pandemic, government action, or infrastructure failures).`,
  },
  {
    title: '16. Contact Information',
    content: `For questions about these Terms or the Service:

  **Email:** support@gympoint.in  
  **Support:** support@gympoint.in  
  **Address:** Rudransh Infotech Private Limited, Pune, Maharashtra, India  
  **Phone:** +91 6390420225

We will respond to legitimate inquiries within a reasonable time.`,
  },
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
            <p className="reveal text-primary-foreground/60">Last updated: March 6, 2026</p>
            <p className="reveal text-primary-foreground/60 max-w-2xl mx-auto mt-4">
              Clear, practical terms that define how GymPoint operates for gyms, members, and partners.
            </p>
          </div>
        </section>

        <section className="py-16 md:py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto">
              <div className="reveal-flip bg-card border border-border rounded-2xl p-8 md:p-10 shadow-card mb-8">
                <div className="grid sm:grid-cols-3 gap-4">
                  {[
                    { title: 'Scope', text: 'Covers GymPoint platform, web, mobile, and API usage.' },
                    { title: 'Eligibility', text: 'Users must be 18+ and authorized to act for their gym.' },
                    { title: 'Accountability', text: 'Defines responsible use, billing, and data obligations.' },
                  ].map((item) => (
                    <div key={item.title} className="rounded-2xl bg-muted/40 border border-border p-4">
                      <h3 className="text-sm font-semibold text-foreground mb-1">{item.title}</h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-6">
                {sections.map((section, i) => (
                  <div key={i} className="reveal bg-card border border-border rounded-2xl p-8 shadow-card" style={{ transitionDelay: `${i * 0.04}s` }}>
                    <h2 className="font-display text-xl font-bold text-foreground mb-4">{section.title}</h2>
                    <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line prose prose-sm max-w-none">
                      {formatContent(section.content)}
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
