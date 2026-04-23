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
    id: "membership-plans",
    title: "Membership Plans & Subscriptions",
    shortDescription:
      "Flexible membership tiers with automated renewals and subscription management.",
    description:
      "Create unlimited membership plans with custom durations, pricing, and benefits. Automate renewals, send timely reminders, and track expiration dates. Give members seamless subscription experiences while reducing administrative overhead.",
  },
  {
    id: "trainer-scheduling",
    title: "Trainer Scheduling & Assignments",
    shortDescription:
      "Intelligent scheduling, session management, and trainer-member assignments.",
    description:
      "Coordinate trainer availability, book sessions, and manage assignments efficiently. Track training history, session notes, and member progress. Optimize trainer utilization and enhance member satisfaction with personalized coaching.",
  },
  {
    id: "performance-reports",
    title: "Performance Reports & Compliance",
    shortDescription:
      "Automated reports for member progress, gym metrics, and regulatory compliance.",
    description:
      "Generate professional reports on member transformations, attendance patterns, and business metrics. Maintain audit trails, compliance records, and data retention policies for enterprise-grade governance.",
  },
  {
    id: "member-communications",
    title: "Member Communications Hub",
    shortDescription:
      "Email, SMS, and in-app notifications for member engagement and retention.",
    description:
      "Reach members with targeted announcements, reminders, and personalized offers. Automate birthday greetings, renewal notices, and achievement celebrations. Build community engagement and reduce churn with consistent communication.",
  },

];
