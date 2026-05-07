import DashboardLayout from '@/components/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarDays, Download, Plus, Sparkles } from 'lucide-react';

export default function WeekPlans() {
  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">Week plans</h2>
            <Badge variant="secondary">Plans</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            Create and manage weekly workout plans with professional templates, assignments, and history.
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
              <CalendarDays className="w-5 h-5 text-primary" /> Weekly builder
            </CardTitle>
            <CardDescription>Drag-and-drop weekly structure (Coming soon)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-border bg-muted/10 p-6 text-sm text-muted-foreground">
              This page is wired as a separate module. Next, we’ll connect it to real plan templates, member assignment,
              and approvals.
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="w-5 h-5 text-primary" /> Quick actions
            </CardTitle>
            <CardDescription>Professional shortcuts (Coming soon)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="rounded-lg border border-border p-3">Template library</div>
            <div className="rounded-lg border border-border p-3">Assign to members</div>
            <div className="rounded-lg border border-border p-3">Version history</div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

