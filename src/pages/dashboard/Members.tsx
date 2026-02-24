import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { useState } from 'react';

const mockMembers = [
  { id: 1, name: 'Rahul Sharma', email: 'rahul@email.com', age: 28, goal: 'Muscle Gain', membership: 'Pro', status: 'Active', bmi: 22.4 },
  { id: 2, name: 'Priya Patel', email: 'priya@email.com', age: 25, goal: 'Weight Loss', membership: 'Basic', status: 'Active', bmi: 27.1 },
  { id: 3, name: 'Amit Singh', email: 'amit@email.com', age: 32, goal: 'Maintain', membership: 'Pro', status: 'Expiring', bmi: 24.8 },
  { id: 4, name: 'Neha Gupta', email: 'neha@email.com', age: 22, goal: 'Weight Loss', membership: 'Basic', status: 'Active', bmi: 29.5 },
  { id: 5, name: 'Vikram Rao', email: 'vikram@email.com', age: 35, goal: 'Muscle Gain', membership: 'Enterprise', status: 'Expired', bmi: 23.2 },
];

export default function Members() {
  const [search, setSearch] = useState('');
  const filtered = mockMembers.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">Members</h2>
          <p className="text-muted-foreground text-sm">Manage your gym members</p>
        </div>
        <Button className="gradient-primary border-0 text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" /> Add Member
        </Button>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-card">
        <div className="p-4 border-b border-border">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search members..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-background" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Goal</TableHead>
                <TableHead>BMI</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="font-medium text-foreground">{m.name}</TableCell>
                  <TableCell className="text-muted-foreground">{m.email}</TableCell>
                  <TableCell>{m.age}</TableCell>
                  <TableCell>{m.goal}</TableCell>
                  <TableCell>{m.bmi}</TableCell>
                  <TableCell><Badge variant="secondary">{m.membership}</Badge></TableCell>
                  <TableCell>
                    <Badge variant={m.status === 'Active' ? 'default' : m.status === 'Expiring' ? 'secondary' : 'destructive'} className={m.status === 'Active' ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                      {m.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon"><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </DashboardLayout>
  );
}
