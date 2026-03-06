import { useState } from 'react';
import PublicLayout from '@/components/PublicLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ArrowRight, Calendar, Clock, User, Tag } from 'lucide-react';

type BlogPost = {
  title: string;
  excerpt: string;
  body: string;
  image: string;
  author: string;
  date: string;
  readTime: string;
  category: string;
};

const featuredPost: BlogPost = {
  title: 'How AI is Revolutionizing Personalized Fitness Plans in 2026',
  excerpt: 'Discover how machine learning algorithms are creating hyper-personalized diet and workout plans that adapt to individual body metrics, goals, and progress in real-time.',
  body: 'Machine learning is no longer a buzzword in fitness — it\'s the backbone of truly personalized training. In 2026, gym software like GymPoint uses algorithms that ingest member stats, goals, and ongoing progress to generate diet and workout plans that adapt in real time.\n\nWe\'ve moved past static PDF plans. Today, AI considers recovery, sleep quality, and even local food availability to suggest meals and adjust rep ranges. Gyms that adopt this see higher member retention and better outcomes because every member feels the plan was built just for them.\n\nThis article walks through how GymPoint\'s AI engine works: from initial assessment to weekly micro-adjustments, and why personalization at scale is finally achievable for every gym.',
  image: 'https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=900&q=80',
  author: 'Dr. Ananya Mehta',
  date: 'Feb 20, 2026',
  readTime: '8 min read',
  category: 'AI & Fitness',
};

const posts: BlogPost[] = [
  { title: '10 Metrics Every Gym Owner Should Track', excerpt: 'From member retention rates to revenue per square foot — these KPIs will transform how you manage your gym.', body: 'Running a gym without tracking the right metrics is like flying blind. Member retention rate, revenue per square foot, average membership lifetime value, and inquiry-to-member conversion are just the start. We break down each KPI, why it matters, and how to improve it using GymPoint\'s analytics so you can make data-driven decisions and grow your business.', image: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=600&q=80', author: 'Vikram Singh', date: 'Feb 15, 2026', readTime: '5 min read', category: 'Business' },
  { title: 'The Science Behind BMI, BMR, and Calorie Tracking', excerpt: 'Understanding the Mifflin-St Jeor formula and how GymPoint uses it to calculate precise calorie requirements.', body: 'GymPoint doesn\'t guess calories — it uses the Mifflin-St Jeor equation to estimate BMR and then applies activity multipliers for TDEE. We explain how BMI is used as a starting point, why BMR matters for diet plans, and how our AI combines these with goals (loss, maintenance, gain) to suggest daily calorie and macro targets that are both safe and effective.', image: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=600&q=80', author: 'Dr. Priya Kapoor', date: 'Feb 10, 2026', readTime: '6 min read', category: 'Health Science' },
  { title: 'Multi-Tenant Architecture: Gym Data Isolation', excerpt: 'A deep dive into our security architecture that ensures complete data isolation between gyms.', body: 'When multiple gyms use the same platform, data must never leak between tenants. This post dives into our multi-tenant architecture: how we isolate databases, enforce tenant context on every API call, and ensure that gym A can never see or modify gym B\'s members, payments, or plans. We also cover role-based access within a gym so admins, trainers, and members see only what they should.', image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80', author: 'Arjun Patel', date: 'Feb 5, 2026', readTime: '7 min read', category: 'Engineering' },
  { title: 'From Lead to Member: Automating Inquiry Management', excerpt: 'How smart follow-up systems convert 40% more inquiries into paying members.', body: 'Inquiries that aren\'t followed up within 24 hours often go cold. GymPoint\'s inquiry module tracks every lead, sends automated reminders, and lets staff log calls and notes. We share the workflows that have helped partner gyms convert 40% more inquiries into members: first-touch response time, structured follow-up sequences, and using the dashboard to prioritize hot leads.', image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&q=80', author: 'Neha Gupta', date: 'Jan 28, 2026', readTime: '4 min read', category: 'Growth' },
  { title: 'Building a Gym Empire: Multi-Location Management', excerpt: 'Managing 5+ gym locations from a single dashboard — real stories from franchise owners.', body: 'Franchise and multi-location owners need one place to see performance across all sites. This case study covers how gym chains use GymPoint to switch between locations, compare revenue and membership trends, and roll out plans or pricing consistently. Real stories from owners managing 5+ locations show how centralization saves time and improves decision-making.', image: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600&q=80', author: 'Rajesh Kumar', date: 'Jan 20, 2026', readTime: '6 min read', category: 'Case Study' },
  { title: 'Vegetarian vs Non-Veg: AI Diet Plans for India', excerpt: 'How our AI generates culturally relevant meal plans with proper macronutrient balance.', body: 'Indian diets are diverse — vegetarian, eggetarian, and non-veg preferences are built into GymPoint\'s AI. We explain how the system respects dietary restrictions, suggests local ingredients, and still hits protein and calorie targets. From dal and paneer to fish and chicken, the engine generates plans that members can actually follow and enjoy.', image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600&q=80', author: 'Chef Meera Joshi', date: 'Jan 12, 2026', readTime: '5 min read', category: 'Nutrition' },
];

const categories = ['All', 'AI & Fitness', 'Business', 'Health Science', 'Engineering', 'Growth', 'Case Study', 'Nutrition'];

export default function Blog() {
  const revealRef = useScrollReveal();
  const [articleOpen, setArticleOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<BlogPost | null>(null);

  const openArticle = (post: BlogPost) => {
    setSelectedArticle(post);
    setArticleOpen(true);
  };

  return (
    <PublicLayout>
      <div ref={revealRef}>
        <section className="relative overflow-hidden py-24 md:py-28">
          <div className="absolute inset-0 gradient-hero" />
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-20 right-[20%] w-72 h-72 bg-primary/15 rounded-full blur-[120px] floating" data-parallax="0.15" />
          </div>
          <div className="container mx-auto px-4 relative z-10 text-center">
            <h1 className="reveal-blur font-display text-4xl md:text-6xl font-bold text-primary-foreground mb-4">
              GymPoint <span className="text-shimmer">Blog</span>
            </h1>
            <p className="reveal text-lg text-primary-foreground/60 max-w-2xl mx-auto">Insights on AI fitness technology, gym business growth, health science, and product engineering.</p>
          </div>
        </section>

        <section className="py-6 bg-background border-b border-border sticky top-16 z-30 glass">
          <div className="container mx-auto px-4">
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {categories.map((cat) => (
                <button key={cat} className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${cat === 'All' ? 'gradient-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-accent'}`}>{cat}</button>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="reveal-flip max-w-6xl mx-auto">
              <div className="group rounded-2xl overflow-hidden bg-card border border-border shadow-card hover:shadow-elevated transition-all duration-500 cursor-pointer magnetic-hover" onClick={() => openArticle(featuredPost)}>
                <div className="grid md:grid-cols-2">
                  <div className="relative overflow-hidden">
                    <img src={featuredPost.image} alt={featuredPost.title} className="w-full h-[300px] md:h-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
                    <div className="absolute top-4 left-4 px-3 py-1 rounded-full gradient-primary text-primary-foreground text-xs font-bold">Featured</div>
                  </div>
                  <div className="p-8 md:p-12 flex flex-col justify-center">
                    <div className="flex items-center gap-2 mb-4"><span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-semibold">{featuredPost.category}</span></div>
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-4 group-hover:text-primary transition-colors">{featuredPost.title}</h2>
                    <p className="text-muted-foreground mb-6 leading-relaxed">{featuredPost.excerpt}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground mb-6">
                      <span className="flex items-center gap-1"><User className="w-3 h-3" />{featuredPost.author}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{featuredPost.date}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{featuredPost.readTime}</span>
                    </div>
                    <Button variant="outline" className="w-fit group-hover:gradient-primary group-hover:border-0 group-hover:text-primary-foreground transition-all" onClick={(e) => { e.stopPropagation(); openArticle(featuredPost); }}>Read Article <ArrowRight className="ml-2 w-4 h-4" /></Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="pb-24 bg-background">
          <div className="container mx-auto px-4">
            <div className="stagger-children grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {posts.map((post) => (
                <article key={post.title} className="tilt-hover group rounded-2xl overflow-hidden bg-card border border-border shadow-card hover:shadow-elevated transition-all duration-500 cursor-pointer" onClick={() => openArticle(post)}>
                  <div className="relative overflow-hidden h-48">
                    <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
                    <div className="absolute top-3 left-3"><span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-background/80 backdrop-blur-sm text-xs font-medium text-foreground"><Tag className="w-3 h-3" />{post.category}</span></div>
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">{post.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{post.excerpt}</p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><User className="w-3 h-3" />{post.author}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{post.readTime}</span>
                    </div>
                    <Button variant="ghost" size="sm" className="mt-3 w-full justify-center group-hover:text-primary" onClick={(e) => { e.stopPropagation(); openArticle(post); }}>Read Article <ArrowRight className="ml-1 w-3 h-3" /></Button>
                  </div>
                </article>
              ))}
            </div>
            <div className="text-center mt-12 reveal">
              <Button size="lg" variant="outline" className="rounded-xl">Load More Articles <ArrowRight className="ml-2 w-4 h-4" /></Button>
            </div>
          </div>
        </section>

        <Dialog open={articleOpen} onOpenChange={setArticleOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col p-0">
            {selectedArticle && (
              <>
                <div className="relative overflow-hidden h-48 shrink-0">
                  <img src={selectedArticle.image} alt={selectedArticle.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
                  <DialogHeader className="absolute bottom-0 left-0 right-0 p-6 pt-12 text-left">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-semibold mb-2">{selectedArticle.category}</span>
                    <DialogTitle className="text-xl md:text-2xl text-primary-foreground">{selectedArticle.title}</DialogTitle>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-primary-foreground/80 mt-2">
                      <span className="flex items-center gap-1"><User className="w-3 h-3" />{selectedArticle.author}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{selectedArticle.date}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{selectedArticle.readTime}</span>
                    </div>
                  </DialogHeader>
                </div>
                <div className="p-6 overflow-y-auto flex-1">
                  <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground">
                    {selectedArticle.body.split('\n\n').map((para, i) => (
                      <p key={i} className="mb-4 last:mb-0">{para}</p>
                    ))}
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </PublicLayout>
  );
}
