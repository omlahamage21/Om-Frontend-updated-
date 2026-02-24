import DashboardLayout from '@/components/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Apple, Droplets, Flame, Beef, Wheat, Cookie } from 'lucide-react';

const macros = {
  calories: { current: 1680, target: 2400, icon: Flame, color: 'text-destructive' },
  protein: { current: 112, target: 160, unit: 'g', icon: Beef, color: 'text-primary' },
  carbs: { current: 180, target: 280, unit: 'g', icon: Wheat, color: 'text-secondary' },
  fats: { current: 48, target: 70, unit: 'g', icon: Cookie, color: 'text-accent-foreground' },
  water: { current: 5, target: 8, unit: 'glasses', icon: Droplets, color: 'text-secondary' },
};

const meals = [
  {
    time: '7:30 AM',
    name: 'Breakfast',
    items: ['Oatmeal with banana & almonds', 'Boiled eggs (3)', 'Green tea'],
    calories: 480,
    protein: 28,
    done: true,
  },
  {
    time: '10:30 AM',
    name: 'Mid-Morning Snack',
    items: ['Protein shake with milk', 'Apple'],
    calories: 280,
    protein: 24,
    done: true,
  },
  {
    time: '1:00 PM',
    name: 'Lunch',
    items: ['Grilled chicken breast (200g)', 'Brown rice (1 cup)', 'Mixed salad', 'Dal'],
    calories: 620,
    protein: 42,
    done: false,
  },
  {
    time: '4:30 PM',
    name: 'Pre-Workout',
    items: ['Banana', 'Peanut butter toast', 'Black coffee'],
    calories: 300,
    protein: 8,
    done: false,
  },
  {
    time: '7:30 PM',
    name: 'Dinner',
    items: ['Paneer tikka (150g)', 'Roti (2)', 'Cucumber raita', 'Mixed veggies'],
    calories: 520,
    protein: 32,
    done: false,
  },
  {
    time: '9:30 PM',
    name: 'Before Bed',
    items: ['Casein shake', 'Handful of walnuts'],
    calories: 200,
    protein: 26,
    done: false,
  },
];

export default function MealPlans() {
  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground">My Meal Plan</h2>
        <p className="text-muted-foreground text-sm">AI-powered nutrition plan tailored for your goals</p>
      </div>

      {/* Macro tracker */}
      <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-5 gap-3 mb-6">
        {Object.entries(macros).map(([key, m]) => {
          const pct = Math.round((m.current / m.target) * 100);
          return (
            <div key={key} className="bg-card border border-border rounded-xl p-4 shadow-card">
              <div className="flex items-center gap-2 mb-2">
                <m.icon className={`w-4 h-4 ${m.color}`} />
                <span className="text-xs font-medium text-muted-foreground capitalize">{key}</span>
              </div>
              <p className="text-lg font-bold font-display text-foreground">
                {m.current}<span className="text-xs text-muted-foreground font-normal">/{m.target}{'unit' in m ? ` ${m.unit}` : ' kcal'}</span>
              </p>
              <Progress value={pct} className="h-1.5 mt-2" />
            </div>
          );
        })}
      </div>

      {/* Meal timeline */}
      <div className="space-y-4">
        {meals.map((meal, i) => (
          <div
            key={i}
            className={`bg-card border rounded-xl p-5 shadow-card transition-all ${
              meal.done ? 'border-primary/30 bg-accent/20' : 'border-border'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  meal.done ? 'gradient-primary text-primary-foreground' : 'bg-accent text-accent-foreground'
                }`}>
                  <Apple className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-semibold text-foreground">{meal.name}</h4>
                  <p className="text-xs text-muted-foreground">{meal.time}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 ml-13 sm:ml-0">
                <Badge variant="secondary">{meal.calories} kcal</Badge>
                <Badge variant="outline">{meal.protein}g protein</Badge>
                {meal.done && <Badge className="gradient-primary border-0 text-primary-foreground">Done</Badge>}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 ml-13">
              {meal.items.map((item, j) => (
                <span key={j} className="text-sm text-muted-foreground bg-accent/50 rounded-lg px-3 py-1">
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
