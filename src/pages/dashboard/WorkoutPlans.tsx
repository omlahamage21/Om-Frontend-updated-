import DashboardLayout from '@/components/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Dumbbell, Clock, Flame, ChevronRight, Play, CheckCircle2 } from 'lucide-react';

const todayWorkout = {
  title: 'Push Day — Chest, Shoulders & Triceps',
  duration: '55 min',
  calories: '420 kcal',
  exercises: [
    { name: 'Flat Bench Press', sets: '4 × 10', rest: '90s', done: true },
    { name: 'Incline Dumbbell Press', sets: '3 × 12', rest: '75s', done: true },
    { name: 'Cable Flyes', sets: '3 × 15', rest: '60s', done: false },
    { name: 'Overhead Press', sets: '4 × 8', rest: '90s', done: false },
    { name: 'Lateral Raises', sets: '3 × 15', rest: '45s', done: false },
    { name: 'Tricep Dips', sets: '3 × 12', rest: '60s', done: false },
    { name: 'Skull Crushers', sets: '3 × 12', rest: '60s', done: false },
  ],
};

const weeklyPlan = [
  { day: 'Mon', label: 'Push', muscles: 'Chest, Shoulders, Triceps', active: true },
  { day: 'Tue', label: 'Pull', muscles: 'Back, Biceps, Rear Delts', active: false },
  { day: 'Wed', label: 'Legs', muscles: 'Quads, Hamstrings, Calves', active: false },
  { day: 'Thu', label: 'Upper', muscles: 'Chest, Back, Arms', active: false },
  { day: 'Fri', label: 'Lower', muscles: 'Legs, Glutes, Core', active: false },
  { day: 'Sat', label: 'HIIT', muscles: 'Full Body Conditioning', active: false },
  { day: 'Sun', label: 'Rest', muscles: 'Recovery & Stretching', active: false },
];

export default function WorkoutPlans() {
  const completed = todayWorkout.exercises.filter((e) => e.done).length;
  const progress = Math.round((completed / todayWorkout.exercises.length) * 100);

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground">My Workout Plan</h2>
        <p className="text-muted-foreground text-sm">Your personalized training program</p>
      </div>

      {/* Weekly overview */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
        {weeklyPlan.map((d) => (
          <div
            key={d.day}
            className={`rounded-xl p-3 text-center border transition-all min-w-[4.5rem] flex-1 ${
              d.active
                ? 'gradient-primary text-primary-foreground border-transparent shadow-neon'
                : 'bg-card border-border text-foreground'
            }`}
          >
            <p className="text-xs font-bold uppercase">{d.day}</p>
            <p className={`text-sm font-semibold mt-1 ${d.active ? '' : 'text-muted-foreground'}`}>{d.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's workout */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl shadow-card">
          <div className="p-6 border-b border-border">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <h3 className="font-display text-base sm:text-lg font-semibold text-foreground">{todayWorkout.title}</h3>
              <Button size="sm" className="gradient-primary border-0 text-primary-foreground w-fit">
                <Play className="w-4 h-4 mr-1" /> Start
              </Button>
            </div>
            <div className="flex gap-4 text-sm text-muted-foreground mb-3">
              <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {todayWorkout.duration}</span>
              <span className="flex items-center gap-1"><Flame className="w-4 h-4 text-destructive" /> {todayWorkout.calories}</span>
            </div>
            <div className="flex items-center gap-3">
              <Progress value={progress} className="flex-1 h-2" />
              <span className="text-xs font-medium text-muted-foreground">{completed}/{todayWorkout.exercises.length}</span>
            </div>
          </div>
          <div className="divide-y divide-border">
            {todayWorkout.exercises.map((ex, i) => (
              <div key={i} className={`flex items-center gap-4 p-4 ${ex.done ? 'bg-accent/30' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  ex.done ? 'bg-primary text-primary-foreground' : 'border-2 border-border text-muted-foreground'
                }`}>
                  {ex.done ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-xs font-bold">{i + 1}</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${ex.done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{ex.name}</p>
                  <p className="text-xs text-muted-foreground">{ex.sets} · Rest {ex.rest}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar stats */}
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-5 shadow-card">
            <h4 className="font-display font-semibold text-foreground mb-3">This Week</h4>
            <div className="space-y-3">
              {[
                { label: 'Workouts Completed', value: '3/6' },
                { label: 'Total Volume', value: '24,500 kg' },
                { label: 'Calories Burned', value: '1,890 kcal' },
                { label: 'Active Minutes', value: '165 min' },
              ].map((s) => (
                <div key={s.label} className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">{s.label}</span>
                  <span className="font-semibold text-foreground">{s.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-5 shadow-card">
            <h4 className="font-display font-semibold text-foreground mb-3">Personal Records</h4>
            <div className="space-y-3">
              {[
                { exercise: 'Bench Press', pr: '100 kg' },
                { exercise: 'Squat', pr: '140 kg' },
                { exercise: 'Deadlift', pr: '160 kg' },
                { exercise: 'OHP', pr: '65 kg' },
              ].map((pr) => (
                <div key={pr.exercise} className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">{pr.exercise}</span>
                  <Badge variant="secondary" className="font-semibold">{pr.pr}</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
