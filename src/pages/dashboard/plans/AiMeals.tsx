import DashboardLayout from '@/components/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain, Sparkles, RefreshCw, Download } from 'lucide-react';

export default function AiMeals() {
  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">AI meals</h2>
            <Badge variant="secondary">Plans</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            Generate meal plans automatically using AI with macros and preferences.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
          <Button className="gradient-primary border-0 text-primary-foreground">
            <RefreshCw className="w-4 h-4 mr-2" /> Generate
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-border shadow-card lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Brain className="w-5 h-5 text-primary" /> AI generator
            </CardTitle>
            <CardDescription>Macros + preferences + substitutions (Coming soon)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-border bg-muted/10 p-6 text-sm text-muted-foreground">
              This page is set up as a separate module. Next, we’ll connect it to the backend AI endpoints and save
              generated plans per member.
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="w-5 h-5 text-primary" /> Professional options
            </CardTitle>
            <CardDescription>Controls (Coming soon)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="rounded-lg border border-border p-3">Allergies & exclusions</div>
            <div className="rounded-lg border border-border p-3">Cuisine preferences</div>
            <div className="rounded-lg border border-border p-3">Budget level</div>
            <div className="rounded-lg border border-border p-3">Veg / Non-veg</div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

