import PublicLayout from '@/components/PublicLayout';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { Button } from '@/components/ui/button';
import { ArrowRight, Calendar, Clock, User, Tag } from 'lucide-react';

const featuredPost = {
  title: 'How AI is Revolutionizing Personalized Fitness Plans in 2026',
  excerpt: 'Discover how machine learning algorithms are creating hyper-personalized diet and workout plans that adapt to individual body metrics, goals, and progress in real-time.',
  image: 'https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=900&q=80',
  author: 'Dr. Ananya Mehta',
  date: 'Feb 20, 2026',
  readTime: '8 min read',
  category: 'AI & Fitness',
};

const posts = [
  {
    title: '10 Metrics Every Gym Owner Should Track in Their Dashboard',
    excerpt: 'From member retention rates to revenue per square foot — these KPIs will transform how you manage your gym business.',
    image: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=600&q=80',
    author: 'Vikram Singh',
    date: 'Feb 15, 2026',
    readTime: '5 min read',
    category: 'Business',
  },
  {
    title: 'The Science Behind BMI, BMR, and Calorie Tracking',
    excerpt: 'Understanding the Mifflin-St Jeor formula and how FitGenius uses it to calculate precise calorie requirements for each member.',
    image: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=600&q=80',
    author: 'Dr. Priya Kapoor',
    date: 'Feb 10, 2026',
    readTime: '6 min read',
    category: 'Health Science',
  },
  {
    title: 'Multi-Tenant Architecture: How We Keep Your Gym Data Isolated',
    excerpt: 'A deep dive into our security architecture that ensures complete data isolation between gyms using gym_id foreign keys and role-based access.',
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80',
    author: 'Arjun Patel',
    date: 'Feb 5, 2026',
    readTime: '7 min read',
    category: 'Engineering',
  },
  {
    title: 'From Lead to Member: Automating Gym Inquiry Management',
    excerpt: 'How smart follow-up systems, automated emails, and CRM-style tracking convert 40% more inquiries into paying members.',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&q=80',
    author: 'Neha Gupta',
    date: 'Jan 28, 2026',
    readTime: '4 min read',
    category: 'Growth',
  },
  {
    title: 'Building a Gym Empire: Multi-Location Management with FitGenius',
    excerpt: 'Managing 5+ gym locations from a single dashboard — real stories from franchise owners who scaled with our platform.',
    image: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600&q=80',
    author: 'Rajesh Kumar',
    date: 'Jan 20, 2026',
    readTime: '6 min read',
    category: 'Case Study',
  },
  {
    title: 'Vegetarian vs Non-Vegetarian: AI Diet Plans for Indian Audiences',
    excerpt: 'How our AI generates culturally relevant meal plans with proper macronutrient balance for both vegetarian and non-vegetarian preferences.',
    image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600&q=80',
    author: 'Chef Meera Joshi',
    date: 'Jan 12, 2026',
    readTime: '5 min read',
    category: 'Nutrition',
  },
];

const categories = ['All', 'AI & Fitness', 'Business', 'Health Science', 'Engineering', 'Growth', 'Case Study', 'Nutrition'];

export default function Blog() {
  const revealRef = useScrollReveal();

  return (
    <PublicLayout>
      <div ref={revealRef}>
        {/* Hero */}
        <section className="relative overflow-hidden py-24 md:py-28">
          <div className="absolute inset-0 gradient-hero" />
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-20 right-[20%] w-72 h-72 bg-primary/15 rounded-full blur-[120px] floating" />
          </div>
          <div className="container mx-auto px-4 relative z-10 text-center">
            <h1 className="reveal font-display text-4xl md:text-6xl font-bold text-primary-foreground mb-4">
              FitGenius <span className="text-gradient-neon">Blog</span>
            </h1>
            <p className="reveal text-lg text-primary-foreground/60 max-w-2xl mx-auto">
              Insights on AI fitness technology, gym business growth, health science, and product engineering from the FitGenius team.
            </p>
          </div>
        </section>

        {/* Categories */}
        <section className="py-6 bg-background border-b border-border sticky top-16 z-30 glass">
          <div className="container mx-auto px-4">
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                    cat === 'All'
                      ? 'gradient-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-accent'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Post */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="reveal max-w-6xl mx-auto">
              <div className="group rounded-2xl overflow-hidden bg-card border border-border shadow-card hover:shadow-elevated transition-all duration-500 cursor-pointer">
                <div className="grid md:grid-cols-2">
                  <div className="relative overflow-hidden">
                    <img
                      src={featuredPost.image}
                      alt={featuredPost.title}
                      className="w-full h-[300px] md:h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                    />
                    <div className="absolute top-4 left-4 px-3 py-1 rounded-full gradient-primary text-primary-foreground text-xs font-bold">
                      Featured
                    </div>
                  </div>
                  <div className="p-8 md:p-12 flex flex-col justify-center">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-semibold">{featuredPost.category}</span>
                    </div>
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-4 group-hover:text-primary transition-colors">
                      {featuredPost.title}
                    </h2>
                    <p className="text-muted-foreground mb-6 leading-relaxed">{featuredPost.excerpt}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground mb-6">
                      <span className="flex items-center gap-1"><User className="w-3 h-3" />{featuredPost.author}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{featuredPost.date}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{featuredPost.readTime}</span>
                    </div>
                    <Button variant="outline" className="w-fit group-hover:gradient-primary group-hover:border-0 group-hover:text-primary-foreground transition-all">
                      Read Article <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Posts Grid */}
        <section className="pb-24 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {posts.map((post, i) => (
                <article
                  key={post.title}
                  className="reveal group rounded-2xl overflow-hidden bg-card border border-border shadow-card hover:shadow-elevated hover:-translate-y-1 transition-all duration-500 cursor-pointer"
                  style={{ transitionDelay: `${i * 0.05}s` }}
                >
                  <div className="relative overflow-hidden h-48">
                    <img
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-background/80 backdrop-blur-sm text-xs font-medium text-foreground">
                        <Tag className="w-3 h-3" />{post.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{post.excerpt}</p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><User className="w-3 h-3" />{post.author}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{post.readTime}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="text-center mt-12 reveal">
              <Button size="lg" variant="outline" className="rounded-xl">
                Load More Articles <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
