import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, Plus, Search, Receipt } from 'lucide-react';

export default function Invoices() {
  const [search, setSearch] = useState('');

  const hasData = useMemo(() => false, []);

  return (
    <DashboardLayout>
      <div className="mb-6 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm text-foreground">
        <p className="font-medium flex items-center gap-2">
          <Receipt className="w-4 h-4 text-primary shrink-0" />
          Subscription invoice layout (PDF &amp; email)
        </p>
        <p className="text-muted-foreground mt-1">
          To edit company name, GST, notes, and logo for gym subscription invoices, open{' '}
          <Link to="/dashboard/settings#invoice-format" className="text-primary font-medium underline-offset-4 hover:underline">
            Settings → Platform invoice format
          </Link>
          .
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-2xl font-bold text-foreground">Invoices</h2>
            <Badge variant="secondary">Finance</Badge>
          </div>
          <p className="text-muted-foreground text-sm">Issue, track, and export invoices.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" disabled>
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
          <Button className="gradient-primary border-0 text-primary-foreground" disabled>
            <Plus className="w-4 h-4 mr-2" /> Create invoice
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-card">
        <div className="p-4 border-b border-border">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search invoice #, member, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-background"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table className="min-w-[900px]">
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Member</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Issued</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!hasData ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                    Invoices are ready to be wired to backend. (UI is live; data integration coming next.)
                  </TableCell>
                </TableRow>
              ) : (
                <TableRow>
                  <TableCell>—</TableCell>
                  <TableCell>—</TableCell>
                  <TableCell>—</TableCell>
                  <TableCell>—</TableCell>
                  <TableCell>—</TableCell>
                  <TableCell className="text-right">—</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </DashboardLayout>
  );
}

