import DashboardLayout from '@/components/DashboardLayout';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Activity,
  Flame,
  Footprints,
  Heart,
  Moon,
  TrendingUp,
  Target,
  Zap,
  Scale,
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const weeklyProgress = [
  { day: 'Mon', calories: 2200, steps: 8500, weight: 78.2 },
  { day: 'Tue', calories: 2350, steps: 10200, weight: 78.0 },
  { day: 'Wed', calories: 2100, steps: 7800, weight: 77.8 },
  { day: 'Thu', calories: 2400, steps: 11000, weight: 77.9 },
  { day: 'Fri', calories: 2300, steps: 9500, weight: 77.6 },
  { day: 'Sat', calories: 2500, steps: 12000, weight: 77.5 },
  { day: 'Sun', calories: 1900, steps: 5200, weight: 77.7 },
];

const bodyMetrics = [
  { label: 'Weight', value: '77.5 kg', change: '-0.7 kg', positive: true, icon: Scale },
  { label: 'Body Fat', value: '18.2%', change: '-0.5%', positive: true, icon: Activity },
  { label: 'Muscle Mass', value: '34.8 kg', change: '+0.3 kg', positive: true, icon: Zap },
  { label: 'BMI', value: '24.1', change: '-0.2', positive: true, icon: Target },
];

const dailyStats = [
  { label: 'Steps', value: '9,500', target: '10,000', pct: 95, icon: Footprints, color: 'text-primary' },
  { label: 'Calories Burned', value: '2,300', target: '2,400', pct: 96, icon: Flame, color: 'text-destructive' },
  { label: 'Heart Rate', value: '72 bpm', target: 'Resting', pct: 100, icon: Heart, color: 'text-destructive' },
  { label: 'Sleep', value: '7.5 hrs', target: '8 hrs', pct: 94, icon: Moon, color: 'text-secondary' },
];

export default function FitnessTracker() {
  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground">Fitness Tracker</h2>
        <p className="text-muted-foreground text-sm">Monitor your daily activity and progress</p>
      </div>

      {/* Daily stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {dailyStats.map((stat) => (
          <div key={stat.label} className="bg-card border border-border rounded-xl p-5 shadow-card">
            <div className="flex items-center gap-2 mb-2">
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
              <span className="text-sm text-muted-foreground">{stat.label}</span>
            </div>
            <p className="text-2xl font-display font-bold text-foreground mb-1">{stat.value}</p>
            <div className="flex items-center gap-2">
              <Progress value={stat.pct} className="flex-1 h-1.5" />
              <span className="text-xs text-muted-foreground">{stat.pct}%</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-card border border-border rounded-xl p-6 shadow-card">
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">Weekly Calorie Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={weeklyProgress}>
              <defs>
                <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(152,60%,42%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(152,60%,42%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(210,20%,90%)" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Area type="monotone" dataKey="calories" stroke="hsl(152,60%,42%)" fill="url(#calGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 shadow-card">
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">Weight Progress</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={weeklyProgress}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(210,20%,90%)" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="weight" stroke="hsl(210,60%,50%)" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Body metrics */}
      <div className="bg-card border border-border rounded-xl p-6 shadow-card">
        <h3 className="font-display text-lg font-semibold text-foreground mb-4">Body Composition</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {bodyMetrics.map((m) => (
            <div key={m.label} className="bg-accent/30 rounded-xl p-4 text-center">
              <m.icon className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-xs text-muted-foreground mb-1">{m.label}</p>
              <p className="text-xl font-display font-bold text-foreground">{m.value}</p>
              <Badge variant={m.positive ? 'default' : 'destructive'} className={m.positive ? 'gradient-primary border-0 text-primary-foreground mt-1' : 'mt-1'}>
                <TrendingUp className="w-3 h-3 mr-1" />{m.change}
              </Badge>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
