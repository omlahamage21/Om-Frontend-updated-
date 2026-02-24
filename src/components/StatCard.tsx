import { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  change?: string;
  positive?: boolean;
}

export default function StatCard({ title, value, icon, change, positive }: StatCardProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 shadow-card hover:shadow-elevated transition-all duration-300 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-1">{title}</p>
          <p className="text-2xl font-display font-bold text-foreground">{value}</p>
          {change && (
            <p className={`text-xs mt-1 font-medium ${positive ? 'text-primary' : 'text-destructive'}`}>
              {change}
            </p>
          )}
        </div>
        <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-primary">
          {icon}
        </div>
      </div>
    </div>
  );
}
