import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus } from 'lucide-react';

const mockPayments = [
  { id: 1, member: 'Rahul Sharma', amount: '₹4,000', status: 'Paid', date: '2026-02-20' },
  { id: 2, member: 'Priya Patel', amount: '₹1,500', status: 'Paid', date: '2026-02-18' },
  { id: 3, member: 'Amit Singh', amount: '₹4,000', status: 'Pending', date: '2026-02-15' },
  { id: 4, member: 'Neha Gupta', amount: '₹1,500', status: 'Overdue', date: '2026-01-28' },
  { id: 5, member: 'Vikram Rao', amount: '₹12,000', status: 'Paid', date: '2026-02-10' },
];

export default function Payments() {
  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">Payments</h2>
          <p className="text-muted-foreground text-sm">Track payment history</p>
        </div>
        <Button className="gradient-primary border-0 text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" /> Record Payment
        </Button>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockPayments.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium text-foreground">{p.member}</TableCell>
                <TableCell className="font-semibold">{p.amount}</TableCell>
                <TableCell>
                  <Badge
                    variant={p.status === 'Paid' ? 'default' : p.status === 'Pending' ? 'secondary' : 'destructive'}
                    className={p.status === 'Paid' ? 'gradient-primary border-0 text-primary-foreground' : ''}
                  >
                    {p.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">{p.date}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </DashboardLayout>
  );
}
