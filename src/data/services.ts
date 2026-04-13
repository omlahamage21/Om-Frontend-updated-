export type ServiceItem = {
  id: string;
  title: string;
  shortDescription: string;
  description: string;
};

export const services: ServiceItem[] = [
  {
    id: "ai-diet",
    title: "AI Diet & Workout Plans",
    shortDescription:
      "Personalized plans generated using advanced AI based on member stats and goals.",
    description:
      "GymPoint creates smart diet and workout plans based on body composition, activity level, goals, and preferences. Trainers can review and fine-tune recommendations, while members get clear daily guidance with progressive routines.",
  },
  {
    id: "member-management",
    title: "Member Management",
    shortDescription:
      "Complete member lifecycle management with attendance, progress tracking, and alerts.",
    description:
      "Manage onboarding, attendance, member profiles, performance logs, and communication in one flow. Keep your team aligned with actionable updates and reduce manual tracking across spreadsheets or separate tools.",
  },
  {
    id: "payment-billing",
    title: "Payment & Billing",
    shortDescription:
      "Seamless payment tracking, membership renewals, and revenue analytics.",
    description:
      "Track invoices, dues, renewals, and payment history from a centralized dashboard. Automated reminders reduce missed payments, while reporting tools help you monitor cash flow and growth by location or plan type.",
  },
  {
    id: "analytics-dashboard",
    title: "Analytics Dashboard",
    shortDescription:
      "Real-time insights into gym performance, member growth, and revenue trends.",
    description:
      "Understand the health of your business with live KPIs for retention, member growth, trainer effectiveness, and collections. Use these insights to make faster decisions and improve operational outcomes.",
  },
  {
    id: "multi-tenant-security",
    title: "Multi-Tenant Security",
    shortDescription:
      "Isolated data per gym with role-based access for admins, trainers, and members.",
    description:
      "Protect sensitive member and business data with role-based permissions and strict tenant isolation. Ensure each gym location accesses only its own data while admins maintain centralized oversight.",
  },
  {
    id: "inquiry-management",
    title: "Inquiry Management",
    shortDescription:
      "Capture leads, track follow-ups, and convert inquiries into memberships.",
    description:
      "Handle incoming leads with structured follow-up stages and reminders. Monitor conversion performance, identify bottlenecks, and give your sales and front-desk teams a clear process from first contact to sign-up.",
  },
];
