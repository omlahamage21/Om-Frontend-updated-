import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Building2, CheckCircle, XCircle } from 'lucide-react';

const mockGyms = [
  { id: 1, name: 'FitZone Mumbai', email: 'fitzone@email.com', plan: 'Pro', status: 'Active', members: 248, expiry: '2026-12-15' },
  { id: 2, name: 'PowerHouse Delhi', email: 'power@email.com', plan: 'Enterprise', status: 'Active', members: 520, expiry: '2027-03-20' },
  { id: 3, name: 'Iron Gym Pune', email: 'iron@email.com', plan: 'Basic', status: 'Suspended', members: 85, expiry: '2026-01-10' },
  { id: 4, name: 'Flex Fitness Bangalore', email: 'flex@email.com', plan: 'Pro', status: 'Active', members: 340, expiry: '2026-08-30' },
];

export default function Gyms() {
  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">All Gyms</h2>
          <p className="text-muted-foreground text-sm">Master admin — manage gym accounts</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Gym Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Members</TableHead>
              <TableHead>Expiry</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockGyms.map((g) => (
              <TableRow key={g.id}>
                <TableCell className="font-medium text-foreground">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-primary" />
                    {g.name}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{g.email}</TableCell>
                <TableCell><Badge variant="secondary">{g.plan}</Badge></TableCell>
                <TableCell>{g.members}</TableCell>
                <TableCell className="text-muted-foreground">{g.expiry}</TableCell>
                <TableCell>
                  <Badge variant={g.status === 'Active' ? 'default' : 'destructive'}
                    className={g.status === 'Active' ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                    {g.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" title="Activate">
                      <CheckCircle className="w-4 h-4 text-primary" />
                    </Button>
                    <Button variant="ghost" size="icon" title="Suspend">
                      <XCircle className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </DashboardLayout>
  );
}
