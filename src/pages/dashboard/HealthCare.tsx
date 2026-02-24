import DashboardLayout from '@/components/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Heart,
  Droplets,
  Thermometer,
  Brain,
  ShieldCheck,
  AlertTriangle,
  TrendingUp,
  Activity,
} from 'lucide-react';

const vitals = [
  { label: 'Blood Pressure', value: '120/80', unit: 'mmHg', status: 'Normal', icon: Heart, color: 'text-destructive' },
  { label: 'Heart Rate', value: '72', unit: 'bpm', status: 'Normal', icon: Activity, color: 'text-primary' },
  { label: 'Blood Sugar', value: '95', unit: 'mg/dL', status: 'Normal', icon: Droplets, color: 'text-secondary' },
  { label: 'Body Temperature', value: '98.4', unit: '°F', status: 'Normal', icon: Thermometer, color: 'text-accent-foreground' },
];

const healthScore = 82;

const healthTips = [
  { title: 'Hydration', desc: 'Drink at least 3L of water daily for optimal muscle recovery', priority: 'high' },
  { title: 'Sleep Quality', desc: 'Aim for 7-9 hours of sleep. Your average is 7.2 hours', priority: 'medium' },
  { title: 'Stress Management', desc: 'Consider adding 10 min meditation to your routine', priority: 'medium' },
  { title: 'Posture Check', desc: 'Focus on thoracic mobility exercises during warm-up', priority: 'low' },
];

const healthHistory = [
  { date: 'Feb 20, 2026', type: 'Checkup', notes: 'All vitals normal. Vitamin D slightly low.', doctor: 'Dr. Mehta' },
  { date: 'Jan 15, 2026', type: 'Blood Test', notes: 'Cholesterol within range. Iron levels good.', doctor: 'Dr. Sharma' },
  { date: 'Dec 05, 2025', type: 'Body Assessment', notes: 'Body fat reduced by 2%. Muscle mass up 1.5 kg.', doctor: 'Trainer Raj' },
];

const supplements = [
  { name: 'Whey Protein', dosage: '30g post-workout', timing: 'After gym', taken: true },
  { name: 'Creatine Monohydrate', dosage: '5g daily', timing: 'Morning', taken: true },
  { name: 'Omega-3 Fish Oil', dosage: '1000mg', timing: 'With lunch', taken: false },
  { name: 'Vitamin D3', dosage: '2000 IU', timing: 'Morning', taken: false },
  { name: 'Multivitamin', dosage: '1 tablet', timing: 'After breakfast', taken: true },
];

export default function HealthCare() {
  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground">Health & Wellness</h2>
        <p className="text-muted-foreground text-sm">Your comprehensive health dashboard</p>
      </div>

      {/* Health score + vitals */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        <div className="bg-card border border-border rounded-xl p-6 shadow-card flex flex-col items-center justify-center">
          <div className="relative w-28 h-28 mb-3">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--border))" strokeWidth="8" />
              <circle
                cx="50" cy="50" r="42" fill="none"
                stroke="hsl(152,60%,42%)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${healthScore * 2.64} ${264 - healthScore * 2.64}`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-display font-bold text-foreground">{healthScore}</span>
              <span className="text-[10px] text-muted-foreground">Health Score</span>
            </div>
          </div>
          <Badge className="gradient-primary border-0 text-primary-foreground">Good</Badge>
        </div>

        {vitals.map((v) => (
          <div key={v.label} className="bg-card border border-border rounded-xl p-5 shadow-card">
            <v.icon className={`w-5 h-5 ${v.color} mb-2`} />
            <p className="text-xs text-muted-foreground">{v.label}</p>
            <p className="text-xl font-display font-bold text-foreground">{v.value} <span className="text-xs font-normal text-muted-foreground">{v.unit}</span></p>
            <Badge variant="secondary" className="mt-2"><ShieldCheck className="w-3 h-3 mr-1" />{v.status}</Badge>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Supplements tracker */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-card">
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">💊 Supplement Tracker</h3>
          <div className="space-y-3">
            {supplements.map((s) => (
              <div key={s.name} className={`flex items-center justify-between p-3 rounded-lg ${s.taken ? 'bg-accent/30' : 'bg-background'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    s.taken ? 'gradient-primary text-primary-foreground' : 'border-2 border-border'
                  }`}>
                    {s.taken ? '✓' : ''}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.dosage} · {s.timing}</p>
                  </div>
                </div>
                <Badge variant={s.taken ? 'default' : 'outline'} className={s.taken ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                  {s.taken ? 'Taken' : 'Pending'}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Health tips */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-card">
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">🧠 AI Health Insights</h3>
          <div className="space-y-3">
            {healthTips.map((tip) => (
              <div key={tip.title} className="flex gap-3 p-3 rounded-lg bg-background">
                <div className="shrink-0 mt-0.5">
                  {tip.priority === 'high' ? (
                    <AlertTriangle className="w-4 h-4 text-destructive" />
                  ) : tip.priority === 'medium' ? (
                    <Brain className="w-4 h-4 text-secondary" />
                  ) : (
                    <TrendingUp className="w-4 h-4 text-primary" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{tip.title}</p>
                  <p className="text-xs text-muted-foreground">{tip.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Health history */}
      <div className="bg-card border border-border rounded-xl p-6 shadow-card">
        <h3 className="font-display text-lg font-semibold text-foreground mb-4">📋 Health History</h3>
        <div className="space-y-3">
          {healthHistory.map((h, i) => (
            <div key={i} className="flex items-start gap-4 p-3 border-b border-border last:border-0">
              <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-foreground">{h.type}</span>
                  <Badge variant="outline" className="text-xs">{h.doctor}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{h.notes}</p>
                <p className="text-xs text-muted-foreground mt-1">{h.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
