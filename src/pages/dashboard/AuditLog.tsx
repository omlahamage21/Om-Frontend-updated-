import DashboardLayout from '@/components/DashboardLayout';
import { FileText } from 'lucide-react';

export default function AuditLog() {
  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0 mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground">Audit Log</h2>
        <p className="text-muted-foreground text-sm">Platform activity and change history. Connect to backend audit events when implemented.</p>
      </div>
      <div className="bg-card border border-border rounded-xl p-12 text-center text-muted-foreground">
        <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>Audit log will show key actions (user changes, gym updates, settings) once backend logging is enabled.</p>
      </div>
    </DashboardLayout>
  );
}
