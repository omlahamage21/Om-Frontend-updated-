import { useState, useRef } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Camera, Upload, Loader2, Flame, Beef, Wheat, Cookie, Droplets, Plus, Minus, Target, Sparkles, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

interface NutrientInfo {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
  quantity: string;
}

interface DailyGoals {
  calories: { current: number; target: number };
  protein: { current: number; target: number };
  carbs: { current: number; target: number };
  fats: { current: number; target: number };
  fiber: { current: number; target: number };
  water: { current: number; target: number };
}

const defaultGoals: DailyGoals = {
  calories: { current: 0, target: 2400 },
  protein: { current: 0, target: 160 },
  carbs: { current: 0, target: 280 },
  fats: { current: 0, target: 70 },
  fiber: { current: 0, target: 30 },
  water: { current: 0, target: 8 },
};

const foodDatabase: Record<string, NutrientInfo[]> = {
  indian: [
    { name: 'Roti (Chapati)', calories: 120, protein: 3.5, carbs: 22, fats: 3, fiber: 2, quantity: '1 piece' },
    { name: 'Dal Tadka', calories: 180, protein: 12, carbs: 20, fats: 6, fiber: 4, quantity: '1 bowl' },
    { name: 'Rice (Steamed)', calories: 200, protein: 4, carbs: 45, fats: 0.5, fiber: 1, quantity: '1 cup' },
    { name: 'Paneer Butter Masala', calories: 320, protein: 14, carbs: 12, fats: 24, fiber: 2, quantity: '1 serving' },
  ],
  breakfast: [
    { name: 'Poha', calories: 250, protein: 5, carbs: 42, fats: 8, fiber: 3, quantity: '1 plate' },
    { name: 'Idli', calories: 80, protein: 2, carbs: 16, fats: 0.5, fiber: 1, quantity: '1 piece' },
    { name: 'Paratha (Aloo)', calories: 280, protein: 6, carbs: 38, fats: 12, fiber: 3, quantity: '1 piece' },
    { name: 'Omelette (2 eggs)', calories: 180, protein: 14, carbs: 1, fats: 13, fiber: 0, quantity: '1 serving' },
  ],
  snacks: [
    { name: 'Samosa', calories: 260, protein: 4, carbs: 28, fats: 15, fiber: 2, quantity: '1 piece' },
    { name: 'Banana', calories: 105, protein: 1.3, carbs: 27, fats: 0.4, fiber: 3, quantity: '1 medium' },
    { name: 'Protein Shake', calories: 220, protein: 30, carbs: 8, fats: 5, fiber: 1, quantity: '1 glass' },
    { name: 'Mixed Nuts', calories: 175, protein: 5, carbs: 6, fats: 16, fiber: 2, quantity: '30g' },
  ],
  nonveg: [
    { name: 'Chicken Breast (Grilled)', calories: 165, protein: 31, carbs: 0, fats: 3.6, fiber: 0, quantity: '100g' },
    { name: 'Egg Bhurji', calories: 220, protein: 16, carbs: 4, fats: 16, fiber: 1, quantity: '2 eggs' },
    { name: 'Fish Curry', calories: 240, protein: 22, carbs: 8, fats: 14, fiber: 1, quantity: '1 serving' },
    { name: 'Chicken Biryani', calories: 450, protein: 24, carbs: 52, fats: 16, fiber: 2, quantity: '1 plate' },
  ],
};

function simulateAIAnalysis(): NutrientInfo[] {
  const categories = Object.keys(foodDatabase);
  const selectedCategory = categories[Math.floor(Math.random() * categories.length)];
  const items = foodDatabase[selectedCategory];
  const count = Math.floor(Math.random() * 3) + 2;
  const shuffled = [...items].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

export default function MealScanner() {
  const [goals, setGoals] = useState<DailyGoals>(() => {
    const saved = localStorage.getItem('gympoint_daily_goals');
    return saved ? JSON.parse(saved) : defaultGoals;
  });
  const [scanning, setScanning] = useState(false);
  const [scannedItems, setScannedItems] = useState<NutrientInfo[]>([]);
  const [preview, setPreview] = useState<string | null>(null);
  const [editingGoals, setEditingGoals] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const saveGoals = (updated: DailyGoals) => {
    setGoals(updated);
    localStorage.setItem('gympoint_daily_goals', JSON.stringify(updated));
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);
    analyzeImage();
  };

  const analyzeImage = async () => {
    setScanning(true);
    setScannedItems([]);
    await new Promise((r) => setTimeout(r, 2000));
    const results = simulateAIAnalysis();
    setScannedItems(results);
    setScanning(false);
    toast.success('Meal analyzed!', { description: `Found ${results.length} food items in your meal.` });
  };

  const addToDaily = () => {
    const totals = scannedItems.reduce(
      (acc, item) => ({
        calories: acc.calories + item.calories,
        protein: acc.protein + item.protein,
        carbs: acc.carbs + item.carbs,
        fats: acc.fats + item.fats,
        fiber: acc.fiber + item.fiber,
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 }
    );

    const updated: DailyGoals = {
      ...goals,
      calories: { ...goals.calories, current: goals.calories.current + totals.calories },
      protein: { ...goals.protein, current: goals.protein.current + totals.protein },
      carbs: { ...goals.carbs, current: goals.carbs.current + totals.carbs },
      fats: { ...goals.fats, current: goals.fats.current + totals.fats },
      fiber: { ...goals.fiber, current: goals.fiber.current + totals.fiber },
    };
    saveGoals(updated);
    toast.success('Added to daily goals!', { description: `+${totals.calories} kcal, +${totals.protein}g protein` });
    setScannedItems([]);
    setPreview(null);
  };

  const resetDaily = () => {
    const reset: DailyGoals = {
      calories: { current: 0, target: goals.calories.target },
      protein: { current: 0, target: goals.protein.target },
      carbs: { current: 0, target: goals.carbs.target },
      fats: { current: 0, target: goals.fats.target },
      fiber: { current: 0, target: goals.fiber.target },
      water: { current: 0, target: goals.water.target },
    };
    saveGoals(reset);
    toast.info('Daily progress reset!');
  };

  const updateTarget = (key: keyof DailyGoals, value: number) => {
    const updated = { ...goals, [key]: { ...goals[key], target: value } };
    saveGoals(updated);
  };

  const macroCards = [
    { key: 'calories' as const, label: 'Calories', unit: 'kcal', icon: Flame, color: 'text-destructive' },
    { key: 'protein' as const, label: 'Protein', unit: 'g', icon: Beef, color: 'text-primary' },
    { key: 'carbs' as const, label: 'Carbs', unit: 'g', icon: Wheat, color: 'text-secondary' },
    { key: 'fats' as const, label: 'Fats', unit: 'g', icon: Cookie, color: 'text-accent-foreground' },
    { key: 'fiber' as const, label: 'Fiber', unit: 'g', icon: Droplets, color: 'text-primary' },
  ];

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" /> AI Meal Scanner
          </h2>
          <p className="text-muted-foreground text-sm">Snap a photo of your meal and get instant nutrition analysis</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setEditingGoals(!editingGoals)}>
            <Target className="w-4 h-4 mr-1" /> {editingGoals ? 'Done' : 'Set Goals'}
          </Button>
          <Button variant="outline" size="sm" onClick={resetDaily}>
            <RotateCcw className="w-4 h-4 mr-1" /> Reset Day
          </Button>
        </div>
      </div>

      {/* Daily Goals Tracker */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        {macroCards.map((m) => {
          const data = goals[m.key];
          const pct = Math.min(Math.round((data.current / data.target) * 100), 100);
          return (
            <motion.div key={m.key} layout className="bg-card border border-border rounded-xl p-4 shadow-card">
              <div className="flex items-center gap-2 mb-2">
                <m.icon className={`w-4 h-4 ${m.color}`} />
                <span className="text-xs font-medium text-muted-foreground">{m.label}</span>
              </div>
              <p className="text-lg font-bold font-display text-foreground">
                {Math.round(data.current)}
                <span className="text-xs text-muted-foreground font-normal">/{data.target} {m.unit}</span>
              </p>
              <Progress value={pct} className="h-1.5 mt-2" />
              {editingGoals && (
                <div className="mt-2 flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => updateTarget(m.key, Math.max(0, data.target - (m.key === 'calories' ? 100 : 10)))}>
                    <Minus className="w-3 h-3" />
                  </Button>
                  <span className="text-xs text-muted-foreground flex-1 text-center">{data.target}</span>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => updateTarget(m.key, data.target + (m.key === 'calories' ? 100 : 10))}>
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Scanner */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6 shadow-card">
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">Scan Your Meal</h3>

          {preview ? (
            <div className="relative rounded-xl overflow-hidden mb-4">
              <img src={preview} alt="Meal" className="w-full h-64 object-cover" />
              {scanning && (
                <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                  <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">AI is analyzing your meal...</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="border-2 border-dashed border-border rounded-xl h-64 flex flex-col items-center justify-center gap-4 mb-4 bg-muted/30">
              <Camera className="w-12 h-12 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Take a photo or upload an image of your meal</p>
            </div>
          )}

          <div className="flex gap-3">
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
            <Button className="flex-1 gradient-primary border-0 text-primary-foreground" onClick={() => cameraRef.current?.click()} disabled={scanning}>
              <Camera className="w-4 h-4 mr-2" /> Take Photo
            </Button>
            <Button variant="outline" className="flex-1" onClick={() => fileRef.current?.click()} disabled={scanning}>
              <Upload className="w-4 h-4 mr-2" /> Upload
            </Button>
          </div>
        </div>

        {/* Results */}
        <AnimatePresence>
          {scannedItems.length > 0 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="bg-card border border-border rounded-xl p-6 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-semibold text-foreground">Analysis Results</h3>
                <Badge className="gradient-primary border-0 text-primary-foreground">AI Detected</Badge>
              </div>

              <div className="overflow-x-auto mb-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Food Item</TableHead>
                      <TableHead>Qty</TableHead>
                      <TableHead>Cal</TableHead>
                      <TableHead>Protein</TableHead>
                      <TableHead>Carbs</TableHead>
                      <TableHead>Fats</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {scannedItems.map((item, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium text-foreground">{item.name}</TableCell>
                        <TableCell className="text-muted-foreground">{item.quantity}</TableCell>
                        <TableCell><Badge variant="secondary">{item.calories}</Badge></TableCell>
                        <TableCell className="text-primary font-medium">{item.protein}g</TableCell>
                        <TableCell className="text-secondary font-medium">{item.carbs}g</TableCell>
                        <TableCell className="text-accent-foreground font-medium">{item.fats}g</TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="border-t-2 border-primary/20">
                      <TableCell className="font-bold text-foreground">Total</TableCell>
                      <TableCell />
                      <TableCell><Badge className="gradient-primary border-0 text-primary-foreground">{scannedItems.reduce((s, i) => s + i.calories, 0)}</Badge></TableCell>
                      <TableCell className="text-primary font-bold">{scannedItems.reduce((s, i) => s + i.protein, 0)}g</TableCell>
                      <TableCell className="text-secondary font-bold">{scannedItems.reduce((s, i) => s + i.carbs, 0)}g</TableCell>
                      <TableCell className="text-accent-foreground font-bold">{scannedItems.reduce((s, i) => s + i.fats, 0)}g</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>

              <Button className="w-full gradient-primary border-0 text-primary-foreground" onClick={addToDaily}>
                <Plus className="w-4 h-4 mr-2" /> Add to Daily Goals
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}
