import DashboardLayout from '@/components/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Apple, Download, Plus, UtensilsCrossed } from 'lucide-react';

export default function WeekMeals() {
  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">Week meals</h2>
            <Badge variant="secondary">Plans</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            Build weekly meal plans with macros, preferences, and professional export/share options.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
          <Button className="gradient-primary border-0 text-primary-foreground">
            <Plus className="w-4 h-4 mr-2" /> New plan
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-border shadow-card lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <UtensilsCrossed className="w-5 h-5 text-primary" /> Weekly meal builder
            </CardTitle>
            <CardDescription>Macros, allergies, and substitutions (Coming soon)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-border bg-muted/10 p-6 text-sm text-muted-foreground">
              This is a separate page for weekly meal planning. Next, we’ll connect it to the AI meals generator,
              macro targets, and member assignment.
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Apple className="w-5 h-5 text-primary" /> Nutrition tools
            </CardTitle>
            <CardDescription>Professional tools (Coming soon)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="rounded-lg border border-border p-3">Macro presets</div>
            <div className="rounded-lg border border-border p-3">Shopping list</div>
            <div className="rounded-lg border border-border p-3">Dietary preferences</div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

