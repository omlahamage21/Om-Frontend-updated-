import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Headphones, Loader2, MessageSquare, Pencil, CheckCircle, MoreHorizontal,
  Eye, Copy, Clock, CheckCircle2, AlertCircle,
} from 'lucide-react';
import { ticketService, type Ticket } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';

const statusColors: Record<string, string> = {
  open: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
  in_progress: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30',
  verified: 'bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/30',
  solved: 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30',
};

export default function SupportTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [status, setStatus] = useState('open');
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();

  const loadTickets = () => {
    setLoading(true);
    ticketService.list().then((res) => setTickets(res.data)).catch(() => setTickets([])).finally(() => setLoading(false));
  };

  useEffect(() => { loadTickets(); }, []);

  const openDetail = (t: Ticket) => {
    setSelected(t);
    setStatus(t.status);
    setAdminNotes(t.admin_notes || '');
    setDetailOpen(true);
  };

  const handleSave = () => {
    if (!selected) return;
    setSaving(true);
    ticketService.update(selected.id, { status, admin_notes: adminNotes })
      .then(() => {
        toast({ title: 'Ticket updated' });
        setDetailOpen(false);
        setSelected(null);
        loadTickets();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setSaving(false));
  };

  const filteredByStatus = filterStatus === 'all' ? tickets : tickets.filter((t) => t.status === filterStatus);
  const filtered = searchQuery.trim()
    ? filteredByStatus.filter(
        (t) =>
          t.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.name?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : filteredByStatus;
  const formatDate = (d: string) => new Date(d).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' });

  const setTicketStatus = (t: Ticket, newStatus: string) => {
    ticketService
      .update(t.id, { status: newStatus })
      .then(() => {
        toast({ title: 'Updated', description: `Ticket marked as ${newStatus.replace('_', ' ')}.` });
        loadTickets();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }));
  };

  const copyTicketInfo = (t: Ticket) => {
    const text = `${t.subject}\nFrom: ${t.name || t.email}\nCategory: ${t.category}\nStatus: ${t.status}\n\n${t.message}`;
    navigator.clipboard.writeText(text).then(() => toast({ title: 'Copied', description: 'Ticket details copied.' }));
  };

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground truncate">Support Tickets</h2>
          <p className="text-muted-foreground text-sm">View and manage support requests. Verify and mark as solved.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Label className="text-sm text-muted-foreground">Search</Label>
            <Input
              placeholder="Subject, name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-[200px]"
            />
          </div>
          <div className="flex items-center gap-2">
            <Label className="text-sm text-muted-foreground">Status</Label>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in_progress">In progress</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="solved">Solved</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground py-8"><Loader2 className="w-5 h-5 animate-spin" /> Loading…</div>
      ) : (
        <div className="bg-card border border-border rounded-xl shadow-card overflow-x-auto max-w-full">
          <Table className="min-w-[640px]">
            <TableHeader>
              <TableRow>
                <TableHead>Subject</TableHead>
                <TableHead>From</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium max-w-[200px] truncate">
                    <div className="flex items-center gap-2"><MessageSquare className="w-4 h-4 text-muted-foreground shrink-0" />{t.subject}</div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{t.name || t.email}</TableCell>
                  <TableCell><Badge variant="secondary">{t.category}</Badge></TableCell>
                  <TableCell><Badge variant="outline" className={statusColors[t.status] || ''}>{t.status.replace('_', ' ')}</Badge></TableCell>
                  <TableCell className="text-muted-foreground text-sm">{formatDate(t.created_at)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openDetail(t)}>
                          <Eye className="w-4 h-4 mr-2" /> View & update
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setTicketStatus(t, 'open')} disabled={t.status === 'open'}>
                          <AlertCircle className="w-4 h-4 mr-2" /> Mark open
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setTicketStatus(t, 'in_progress')} disabled={t.status === 'in_progress'}>
                          <Clock className="w-4 h-4 mr-2" /> Mark in progress
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setTicketStatus(t, 'verified')} disabled={t.status === 'verified'}>
                          <CheckCircle className="w-4 h-4 mr-2" /> Mark verified
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setTicketStatus(t, 'solved')} disabled={t.status === 'solved'}>
                          <CheckCircle2 className="w-4 h-4 mr-2" /> Mark solved
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => copyTicketInfo(t)}>
                          <Copy className="w-4 h-4 mr-2" /> Copy details
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filtered.length === 0 && (
            <div className="p-8 text-center text-muted-foreground flex flex-col items-center gap-2">
              <Headphones className="w-10 h-10 opacity-50" /> No tickets match the filter.
            </div>
          )}
        </div>
      )}

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Ticket details</DialogTitle>
            <DialogDescription>{selected?.subject}</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="rounded-lg bg-muted/50 p-3 text-sm">
                <p className="text-muted-foreground text-xs mb-1">From: {selected.name || '—'} ({selected.email})</p>
                <p className="text-muted-foreground text-xs mb-2">Created: {formatDate(selected.created_at)}</p>
                <p className="text-foreground whitespace-pre-wrap">{selected.message}</p>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in_progress">In progress</SelectItem>
                    <SelectItem value="verified">Verified</SelectItem>
                    <SelectItem value="solved">Solved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Admin notes (internal)</Label>
                <Textarea value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} placeholder="Internal notes, resolution summary…" rows={3} className="resize-none" />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving} className="gradient-primary border-0 text-primary-foreground">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CheckCircle className="w-4 h-4 mr-1" /> Update</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </DashboardLayout>
  );
}
