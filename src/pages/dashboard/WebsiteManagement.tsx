import { Link, useParams } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const sections = {
  overview: {
    title: 'Website overview',
    description: 'Control the customer-facing site, content, and brand experience from one place.',
    focus: [
      'Keep brand, pricing, and location details consistent across pages.',
      'Manage SEO, analytics, and lead capture to drive inbound growth.',
      'Coordinate promotions, blog content, and testimonials in one flow.',
    ],
  },
  pages: {
    title: 'Pages & layouts',
    description: 'Define hero sections, feature blocks, and landing page structure.',
    focus: [
      'Publish new marketing pages or update existing layouts.',
      'Control page ordering and highlight flagship programs.',
      'Standardize CTAs and conversion modules across the site.',
    ],
  },
  navigation: {
    title: 'Navigation & menus',
    description: 'Organize navigation, footer links, and site hierarchy.',
    focus: [
      'Update top navigation and footer sections.',
      'Manage dropdown groupings for enterprise offerings.',
      'Route traffic to key conversion pages or offers.',
    ],
  },
  content: {
    title: 'Content management',
    description: 'Control marketing copy, headlines, and structured content blocks.',
    focus: [
      'Refresh value propositions and product storytelling.',
      'Standardize tone and messaging for new audiences.',
      'Track change history for approvals and releases.',
    ],
  },
  media: {
    title: 'Media library',
    description: 'Manage images, videos, and brand assets.',
    focus: [
      'Upload hero imagery, partner logos, and campaign creatives.',
      'Maintain image guidelines for consistent presentation.',
      'Organize assets by campaign, page, or region.',
    ],
  },
  seo: {
    title: 'SEO & metadata',
    description: 'Control page titles, descriptions, and share previews.',
    focus: [
      'Optimize search visibility for brand and local terms.',
      'Manage Open Graph metadata for social sharing.',
      'Review sitemap readiness before campaigns.',
    ],
  },
  blog: {
    title: 'Blog & news',
    description: 'Publish thought leadership, case studies, and updates.',
    focus: [
      'Schedule posts with author attribution and tags.',
      'Highlight featured content on the homepage.',
      'Track performance of high-impact topics.',
    ],
  },
  promotions: {
    title: 'Promotions & banners',
    description: 'Create seasonal offers, announcements, and CTA banners.',
    focus: [
      'Run limited-time campaigns with clear start and end dates.',
      'Coordinate banners across pricing and signup pages.',
      'Measure click-through from each promotion.',
    ],
  },
  forms: {
    title: 'Forms & lead capture',
    description: 'Manage inquiry forms, demo requests, and conversion flows.',
    focus: [
      'Route leads to the right sales or support workflow.',
      'Add qualifying questions for enterprise prospects.',
      'Ensure compliance with consent and privacy needs.',
    ],
  },
  legal: {
    title: 'Legal & compliance',
    description: 'Update privacy policy, terms, and compliance messaging.',
    focus: [
      'Keep policy language aligned with business changes.',
      'Maintain audit-ready compliance documentation.',
      'Ensure regional regulatory requirements are covered.',
    ],
  },
  integrations: {
    title: 'Integrations',
    description: 'Manage marketing and tracking integrations.',
    focus: [
      'Control analytics, CRM, and ad platform scripts.',
      'Review integration health and data quality.',
      'Validate new tools before launch.',
    ],
  },
  redirects: {
    title: 'Redirects & aliases',
    description: 'Protect SEO and traffic when URLs change.',
    focus: [
      'Map legacy pages to new experiences.',
      'Create vanity links for campaigns.',
      'Avoid broken links during releases.',
    ],
  },
  branding: {
    title: 'Brand assets',
    description: 'Manage logos, typography, and design guidelines.',
    focus: [
      'Keep brand kits updated for new campaigns.',
      'Distribute approved assets across teams.',
      'Maintain tone and style standards.',
    ],
  },
  analytics: {
    title: 'Tracking & analytics',
    description: 'Monitor conversion goals and traffic performance.',
    focus: [
      'Review inbound funnel performance by channel.',
      'Track CTA conversions and lead quality.',
      'Report on campaign ROI and attribution.',
    ],
  },
} as const;

type SectionKey = keyof typeof sections;

const sectionLinks: { key: SectionKey; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'pages', label: 'Pages & layouts' },
  { key: 'navigation', label: 'Navigation & menus' },
  { key: 'content', label: 'Content management' },
  { key: 'media', label: 'Media library' },
  { key: 'seo', label: 'SEO & metadata' },
  { key: 'blog', label: 'Blog & news' },
  { key: 'promotions', label: 'Promotions & banners' },
  { key: 'forms', label: 'Forms & lead capture' },
  { key: 'legal', label: 'Legal & compliance' },
  { key: 'integrations', label: 'Integrations' },
  { key: 'redirects', label: 'Redirects & aliases' },
  { key: 'branding', label: 'Brand assets' },
  { key: 'analytics', label: 'Tracking & analytics' },
];

export default function WebsiteManagement() {
  const params = useParams();
  const sectionKey = (params.section as SectionKey) || 'overview';
  const section = sections[sectionKey] ?? sections.overview;

  return (
    <DashboardLayout>
      <div className="w-full min-w-0 max-w-4xl space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Website management</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground mt-2">
            {section.title}
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base mt-2 max-w-2xl">
            {section.description}
          </p>
        </div>

        <Card className="border-border shadow-card">
          <CardHeader>
            <CardTitle className="text-lg">Key focus areas</CardTitle>
            <CardDescription>Recommended actions for this section</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {section.focus.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-border shadow-card">
          <CardHeader>
            <CardTitle className="text-lg">Website modules</CardTitle>
            <CardDescription>Jump to another website management module</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {sectionLinks.map((link) => (
              <Button
                key={link.key}
                variant={link.key === sectionKey ? 'default' : 'outline'}
                size="sm"
                asChild
              >
                <Link to={`/dashboard/website/${link.key}`}>{link.label}</Link>
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
