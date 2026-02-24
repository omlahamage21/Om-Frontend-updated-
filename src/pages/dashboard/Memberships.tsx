import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus } from 'lucide-react';

const mockPlans = [
  { id: 1, name: 'Monthly Basic', price: '₹1,500', duration: '30 days', members: 85 },
  { id: 2, name: 'Quarterly Pro', price: '₹4,000', duration: '90 days', members: 62 },
  { id: 3, name: 'Yearly Premium', price: '₹12,000', duration: '365 days', members: 48 },
  { id: 4, name: 'Personal Training', price: '₹8,000', duration: '30 days', members: 15 },
];

export default function Memberships() {
  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">Memberships</h2>
          <p className="text-muted-foreground text-sm">Manage membership plans</p>
        </div>
        <Button className="gradient-primary border-0 text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" /> Create Plan
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {mockPlans.map((plan) => (
          <div key={plan.id} className="bg-card border border-border rounded-xl p-5 shadow-card hover:shadow-elevated transition-all">
            <h3 className="font-display font-semibold text-foreground mb-1">{plan.name}</h3>
            <p className="text-2xl font-bold text-primary font-display mb-1">{plan.price}</p>
            <p className="text-xs text-muted-foreground mb-3">{plan.duration}</p>
            <Badge variant="secondary">{plan.members} members</Badge>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
