import DashboardLayout from '@/components/DashboardLayout';
import { Bell } from 'lucide-react';

export default function Notifications() {
  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0 mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground">Notifications</h2>
        <p className="text-muted-foreground text-sm">System and platform notifications. Configure alerts when backend supports it.</p>
      </div>
      <div className="bg-card border border-border rounded-xl p-12 text-center text-muted-foreground">
        <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>No new notifications. You can add email/push alerts for new tickets, gym signups, and billing here.</p>
      </div>
    </DashboardLayout>
  );
}
