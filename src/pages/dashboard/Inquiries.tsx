import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus } from 'lucide-react';

const mockInquiries = [
  { id: 1, name: 'Ravi Kumar', phone: '9876543210', email: 'ravi@email.com', status: 'New', followup: '2026-02-25', message: 'Interested in personal training' },
  { id: 2, name: 'Sana Khan', phone: '9123456789', email: 'sana@email.com', status: 'Contacted', followup: '2026-02-26', message: 'Wants group fitness classes' },
  { id: 3, name: 'Deepak Joshi', phone: '9988776655', email: 'deepak@email.com', status: 'Converted', followup: '-', message: 'Signed up for quarterly plan' },
  { id: 4, name: 'Anita Verma', phone: '9876501234', email: 'anita@email.com', status: 'New', followup: '2026-02-27', message: 'Weight loss program inquiry' },
];

export default function Inquiries() {
  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">Inquiries</h2>
          <p className="text-muted-foreground text-sm">Manage leads and follow-ups</p>
        </div>
        <Button className="gradient-primary border-0 text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" /> Add Inquiry
        </Button>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Message</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Follow-up</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockInquiries.map((inq) => (
              <TableRow key={inq.id}>
                <TableCell className="font-medium text-foreground">{inq.name}</TableCell>
                <TableCell className="text-muted-foreground">{inq.phone}</TableCell>
                <TableCell className="text-muted-foreground">{inq.email}</TableCell>
                <TableCell className="text-muted-foreground max-w-[200px] truncate">{inq.message}</TableCell>
                <TableCell>
                  <Badge variant={inq.status === 'Converted' ? 'default' : inq.status === 'Contacted' ? 'secondary' : 'outline'}
                    className={inq.status === 'Converted' ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                    {inq.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">{inq.followup}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </DashboardLayout>
  );
}
