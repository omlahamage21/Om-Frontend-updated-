import DashboardLayout from '@/components/DashboardLayout';
import StatCard from '@/components/StatCard';
import { useAuth } from '@/contexts/AuthContext';
import {
  Users, CreditCard, Receipt, TrendingUp, Building2, Brain,
  MessageSquare, Dumbbell, Heart, Activity, Apple, GraduationCap, Crown,
} from 'lucide-react';

const masterAdminStats = [
  { title: 'Total Gyms', value: 42, icon: <Building2 className="w-5 h-5" />, change: '+5 this month', positive: true },
  { title: 'Total Members', value: '3,250', icon: <Users className="w-5 h-5" />, change: '+180 this month', positive: true },
  { title: 'Platform Revenue', value: '₹12,50,000', icon: <Receipt className="w-5 h-5" />, change: '+22% growth', positive: true },
  { title: 'Active Subscriptions', value: 38, icon: <Crown className="w-5 h-5" />, change: '90% retention', positive: true },
  { title: 'Active Trainers', value: 156, icon: <GraduationCap className="w-5 h-5" />, change: '+12 this month', positive: true },
  { title: 'AI Plans Generated', value: '1,240', icon: <Brain className="w-5 h-5" />, change: '+89 this week', positive: true },
];

const gymAdminStats = [
  { title: 'Total Members', value: 248, icon: <Users className="w-5 h-5" />, change: '+12 this month', positive: true },
  { title: 'Active Memberships', value: 195, icon: <CreditCard className="w-5 h-5" />, change: '78% active', positive: true },
  { title: 'Revenue (Month)', value: '₹2,45,000', icon: <Receipt className="w-5 h-5" />, change: '+18% vs last month', positive: true },
  { title: 'Active Trainers', value: 8, icon: <GraduationCap className="w-5 h-5" />, change: 'All slots filled', positive: true },
  { title: 'AI Plans Generated', value: 67, icon: <Brain className="w-5 h-5" />, change: '+8 this week', positive: true },
  { title: 'Pending Inquiries', value: 12, icon: <MessageSquare className="w-5 h-5" />, change: '3 follow-ups today', positive: false },
];

const trainerStats = [
  { title: 'Assigned Clients', value: 25, icon: <Users className="w-5 h-5" />, change: '+3 this week', positive: true },
  { title: 'Sessions Today', value: 4, icon: <Dumbbell className="w-5 h-5" />, change: '2 completed', positive: true },
  { title: 'AI Plans Created', value: 18, icon: <Brain className="w-5 h-5" />, change: '+5 this week', positive: true },
  { title: 'Client Rating', value: '4.9 ★', icon: <TrendingUp className="w-5 h-5" />, change: '124 reviews', positive: true },
];

const memberStats = [
  { title: 'Workouts This Week', value: '4/6', icon: <Dumbbell className="w-5 h-5" />, change: '67% complete', positive: true },
  { title: 'Calories Burned', value: '1,890', icon: <Activity className="w-5 h-5" />, change: 'kcal this week', positive: true },
  { title: 'Meal Plan Adherence', value: '85%', icon: <Apple className="w-5 h-5" />, change: '+5% vs last week', positive: true },
  { title: 'Health Score', value: 82, icon: <Heart className="w-5 h-5" />, change: 'Good condition', positive: true },
];

const recentActivity: Record<string, Array<{ text: string; time: string }>> = {
  master_admin: [
    { text: 'New gym "Alpha Gym Hyderabad" registered', time: '1 hour ago' },
    { text: 'FitZone Mumbai renewed Enterprise plan', time: '3 hours ago' },
    { text: 'Iron Gym Pune subscription expiring in 7 days', time: '5 hours ago' },
    { text: 'Platform processed ₹2,80,000 in payments today', time: '8 hours ago' },
  ],
  gym_admin: [
    { text: 'New member Priya Patel registered', time: '2 hours ago' },
    { text: 'AI plan generated for Amit Singh', time: '4 hours ago' },
    { text: 'Payment received — ₹3,500 from Raj Kumar', time: '6 hours ago' },
    { text: 'Trainer Rajesh added 3 new workout plans', time: '1 day ago' },
  ],
  trainer: [
    { text: 'Completed session with Rahul Sharma', time: '1 hour ago' },
    { text: 'Generated AI plan for Neha Gupta', time: '3 hours ago' },
    { text: 'Priya Patel reached personal best on squat', time: '1 day ago' },
    { text: 'New client Vikram Rao assigned to you', time: '2 days ago' },
  ],
  member: [
    { text: 'Completed Push Day workout', time: '2 hours ago' },
    { text: 'Logged breakfast — 480 kcal', time: '5 hours ago' },
    { text: 'Trainer Rajesh left a note for you', time: '1 day ago' },
    { text: 'Weekly health score updated to 82', time: '2 days ago' },
  ],
};

export default function DashboardOverview() {
  const { user } = useAuth();
  const role = user?.role || 'member';

  const statsMap: Record<string, typeof masterAdminStats> = {
    master_admin: masterAdminStats,
    gym_admin: gymAdminStats,
    trainer: trainerStats,
    member: memberStats,
  };

  const stats = statsMap[role] || memberStats;
  const activity = recentActivity[role] || recentActivity.member;

  const greeting: Record<string, string> = {
    master_admin: 'platform',
    gym_admin: 'gym',
    trainer: 'clients',
    member: 'fitness journey',
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground">
          Welcome back, {user?.name || 'User'} 👋
        </h2>
        <p className="text-muted-foreground">Here's what's happening with your {greeting[role]} today.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <div key={stat.title} style={{ animationDelay: `${i * 0.1}s` }}>
            <StatCard {...stat} />
          </div>
        ))}
      </div>

      <div className="mt-8 bg-card border border-border rounded-xl p-6 shadow-card">
        <h3 className="font-display text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {activity.map((a, i) => (
            <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <p className="text-sm text-foreground">{a.text}</p>
              <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">{a.time}</span>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
