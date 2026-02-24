import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Brain, RefreshCw, Download } from 'lucide-react';

const mockPlan = {
  member: 'Rahul Sharma',
  stats: { height: '175 cm', weight: '78 kg', age: 28, bmi: '25.5', calories: '2,400 kcal', goal: 'Muscle Gain' },
  diet: [
    { day: 'Monday', meals: 'Oats + Banana | Chicken Rice Bowl | Grilled Fish + Veggies | Whey Shake' },
    { day: 'Tuesday', meals: 'Egg Whites + Toast | Paneer Wrap | Salmon Salad | Cottage Cheese' },
    { day: 'Wednesday', meals: 'Smoothie Bowl | Chicken Curry + Roti | Tofu Stir Fry | Casein Shake' },
    { day: 'Thursday', meals: 'Poha + Sprouts | Fish Biryani | Grilled Chicken | Greek Yogurt' },
    { day: 'Friday', meals: 'Protein Pancakes | Dal Rice | Chicken Breast + Quinoa | Nuts Mix' },
    { day: 'Saturday', meals: 'Dosa + Chutney | Egg Fried Rice | Lamb Kebab + Salad | Whey Shake' },
    { day: 'Sunday', meals: 'French Toast | Chicken Thali | Rest Day Meal | Light Dinner' },
  ],
  workout: [
    { day: 'Monday', routine: 'Chest + Triceps — Bench Press, Incline DB, Dips, Pushdowns' },
    { day: 'Tuesday', routine: 'Back + Biceps — Deadlift, Rows, Pullups, Curls' },
    { day: 'Wednesday', routine: 'Legs — Squats, Leg Press, Lunges, Calf Raises' },
    { day: 'Thursday', routine: 'Shoulders + Abs — OHP, Lateral Raises, Planks, Crunches' },
    { day: 'Friday', routine: 'Arms — Barbell Curls, Skull Crushers, Hammer Curls' },
    { day: 'Saturday', routine: 'Full Body HIIT — Burpees, Box Jumps, KB Swings' },
    { day: 'Sunday', routine: 'Rest Day — Light stretching, yoga' },
  ],
};

export default function AIPlans() {
  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">AI Plans</h2>
          <p className="text-muted-foreground text-sm">AI-generated diet & workout plans</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline"><RefreshCw className="w-4 h-4 mr-2" /> Regenerate</Button>
          <Button variant="outline"><Download className="w-4 h-4 mr-2" /> Export PDF</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-card border border-border rounded-xl p-6 shadow-card mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <Brain className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-foreground">{mockPlan.member}</h3>
            <p className="text-xs text-muted-foreground">Plan generated on Feb 20, 2026</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {Object.entries(mockPlan.stats).map(([key, val]) => (
            <div key={key} className="bg-accent/50 rounded-lg p-3 text-center">
              <p className="text-xs text-muted-foreground capitalize">{key}</p>
              <p className="font-semibold text-foreground text-sm">{val}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Diet Plan */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6 shadow-card">
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">🥗 7-Day Diet Plan</h3>
          <div className="space-y-3">
            {mockPlan.diet.map((d) => (
              <div key={d.day} className="flex gap-3 items-start">
                <span className="text-xs font-bold text-primary bg-accent rounded-md px-2 py-1 shrink-0 w-20 text-center">{d.day}</span>
                <p className="text-sm text-muted-foreground">{d.meals}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Workout Plan */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-card">
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">🏋️ 7-Day Workout Plan</h3>
          <div className="space-y-3">
            {mockPlan.workout.map((w) => (
              <div key={w.day} className="flex gap-3 items-start">
                <span className="text-xs font-bold text-primary bg-accent rounded-md px-2 py-1 shrink-0 w-20 text-center">{w.day}</span>
                <p className="text-sm text-muted-foreground">{w.routine}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
