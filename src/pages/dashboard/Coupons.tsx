import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, Search, Pencil, Trash2, Loader2, ChevronRight, TicketPercent } from 'lucide-react';
import { couponService, pricingService, type Coupon, type PricingPlan } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';

type FormState = {
  code: string;
  description: string;
  discount_type: 'percent' | 'fixed_paise';
  discount_value: string;
  max_discount_paise: string;
  max_redemptions: string;
  valid_from: string;
  valid_until: string;
  applies_to: 'subscription' | 'all';
  plan_ids: string[];
  is_active: boolean;
};

const emptyForm: FormState = {
  code: '',
  description: '',
  discount_type: 'percent',
  discount_value: '10',
  max_discount_paise: '',
  max_redemptions: '',
  valid_from: '',
  valid_until: '',
  applies_to: 'subscription',
  plan_ids: [],
  is_active: true,
};

function couponToForm(c: Coupon): FormState {
  return {
    code: c.code,
    description: c.description ?? '',
    discount_type: c.discount_type,
    discount_value: String(c.discount_value),
    max_discount_paise: c.max_discount_paise != null ? String(c.max_discount_paise) : '',
    max_redemptions: c.max_redemptions != null ? String(c.max_redemptions) : '',
    valid_from: c.valid_from ? c.valid_from.slice(0, 10) : '',
    valid_until: c.valid_until ? c.valid_until.slice(0, 10) : '',
    applies_to: c.applies_to === 'all' ? 'all' : 'subscription',
    plan_ids: c.plan_ids ?? [],
    is_active: c.is_active !== false,
  };
}

export default function Coupons() {
  const [items, setItems] = useState<Coupon[]>([]);
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Coupon | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  const load = useCallback(() => {
    setLoading(true);
    couponService
      .list()
      .then((res) => setItems(res.data ?? []))
      .catch((err) => {
        toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
        setItems([]);
      })
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    pricingService
      .list()
      .then((res) => setPlans(res.data ?? []))
      .catch(() => setPlans([]));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((c) => {
      const hay = `${c.code} ${c.description ?? ''} ${c.applies_to}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (c: Coupon) => {
    setEditing(c);
    setForm(couponToForm(c));
    setDialogOpen(true);
  };

  const togglePlan = (planId: string) => {
    setForm((f) => ({
      ...f,
      plan_ids: f.plan_ids.includes(planId) ? f.plan_ids.filter((id) => id !== planId) : [...f.plan_ids, planId],
    }));
  };

  const submit = () => {
    const code = form.code.trim();
    if (!code) {
      toast({ title: 'Validation', description: 'Code is required.', variant: 'destructive' });
      return;
    }
    const dv = parseFloat(form.discount_value);
    if (Number.isNaN(dv) || dv <= 0) {
      toast({ title: 'Validation', description: 'Enter a valid discount value.', variant: 'destructive' });
      return;
    }
    if (form.discount_type === 'percent' && (dv < 1 || dv > 100)) {
      toast({ title: 'Validation', description: 'Percent must be between 1 and 100.', variant: 'destructive' });
      return;
    }
    if (form.discount_type === 'fixed_paise' && dv < 100) {
      toast({ title: 'Validation', description: 'Fixed discount must be at least ₹1 (100 paise).', variant: 'destructive' });
      return;
    }

    const payload = {
      code: code.toUpperCase(),
      description: form.description.trim() || null,
      discount_type: form.discount_type,
      discount_value: dv,
      max_discount_paise: form.max_discount_paise.trim() ? parseInt(form.max_discount_paise, 10) : null,
      max_redemptions: form.max_redemptions.trim() ? parseInt(form.max_redemptions, 10) : null,
      valid_from: form.valid_from.trim() || null,
      valid_until: form.valid_until.trim() || null,
      applies_to: form.applies_to,
      plan_ids: form.plan_ids.length > 0 ? form.plan_ids : [],
      is_active: form.is_active,
    };

    setSubmitting(true);
    const req = editing
      ? couponService.update(editing.id, payload)
      : couponService.create(payload as Parameters<typeof couponService.create>[0]);
    req
      .then(() => {
        toast({ title: editing ? 'Updated' : 'Created', description: `Coupon ${payload.code} saved.` });
        setDialogOpen(false);
        load();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setSubmitting(false));
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setDeleting(true);
    couponService
      .delete(deleteTarget.id)
      .then(() => {
        toast({ title: 'Deleted', description: `${deleteTarget.code} removed.` });
        setDeleteTarget(null);
        load();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setDeleting(false));
  };

  const formatDiscount = (c: Coupon) => {
    if (c.discount_type === 'percent') return `${c.discount_value}% off`;
    return `₹${(c.discount_value / 100).toLocaleString('en-IN')} off`;
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-2" aria-label="Breadcrumb">
          <Link to="/dashboard/subscriptions" className="hover:text-foreground transition-colors">
            Subscriptions
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-foreground font-medium">Coupon codes</span>
        </nav>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <TicketPercent className="w-7 h-7 text-primary" />
              <h2 className="font-display text-2xl font-bold text-foreground">Coupon codes</h2>
            </div>
            <p className="text-muted-foreground text-sm mt-1 max-w-2xl">
              Discounts apply at <strong>subscription checkout</strong> (gym billing). Amounts are validated on the server; codes are
              single-use per successful payment toward redemption limits.
            </p>
          </div>
          <Button onClick={openCreate} className="gradient-primary border-0 text-primary-foreground shrink-0">
            <Plus className="w-4 h-4 mr-2" /> Create coupon
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-card">
        <div className="p-4 border-b border-border">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search code or description…"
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
                <TableHead>Code</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Applies to</TableHead>
                <TableHead>Usage</TableHead>
                <TableHead>Validity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                    <Loader2 className="w-5 h-5 animate-spin inline mr-2" /> Loading…
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-12">
                    No coupons yet. Create one for launch promos or partner gyms.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-mono font-semibold">{c.code}</TableCell>
                    <TableCell>{formatDiscount(c)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {c.plan_ids?.length ? `${c.plan_ids.length} plan(s)` : 'All catalog plans'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {c.redemption_count ?? 0}
                      {c.max_redemptions != null ? ` / ${c.max_redemptions}` : ' / ∞'}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-[200px]">
                      {c.valid_from || c.valid_until ? (
                        <>
                          {c.valid_from ? new Date(c.valid_from).toLocaleDateString('en-IN') : '…'} →{' '}
                          {c.valid_until ? new Date(c.valid_until).toLocaleDateString('en-IN') : '…'}
                        </>
                      ) : (
                        'No window'
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={c.is_active ? 'default' : 'secondary'}>{c.is_active ? 'Active' : 'Off'}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(c)} aria-label="Edit">
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive" onClick={() => setDeleteTarget(c)} aria-label="Delete">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col p-0 gap-0">
          <DialogHeader className="px-6 pt-6 pb-2">
            <DialogTitle>{editing ? 'Edit coupon' : 'Create coupon'}</DialogTitle>
            <DialogDescription>Gyms enter this code on the subscription checkout page before paying.</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] px-6">
            <div className="space-y-4 pr-3 pb-4">
              <div className="space-y-2">
                <Label>Code</Label>
                <Input
                  value={form.code}
                  onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                  placeholder="LAUNCH2026"
                  disabled={!!editing}
                />
              </div>
              <div className="space-y-2">
                <Label>Description (internal)</Label>
                <Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={2} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select
                    value={form.discount_type}
                    onValueChange={(v) => setForm((f) => ({ ...f, discount_type: v as FormState['discount_type'] }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percent">Percent off</SelectItem>
                      <SelectItem value="fixed_paise">Fixed (paise)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{form.discount_type === 'percent' ? 'Percent (1–100)' : 'Amount (paise)'}</Label>
                  <Input
                    type="number"
                    value={form.discount_value}
                    onChange={(e) => setForm((f) => ({ ...f, discount_value: e.target.value }))}
                  />
                </div>
              </div>
              {form.discount_type === 'percent' && (
                <div className="space-y-2">
                  <Label>Max discount cap (paise, optional)</Label>
                  <Input
                    type="number"
                    placeholder="e.g. 50000 for ₹500 max"
                    value={form.max_discount_paise}
                    onChange={(e) => setForm((f) => ({ ...f, max_discount_paise: e.target.value }))}
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Max redemptions (empty = unlimited)</Label>
                  <Input
                    type="number"
                    min={1}
                    value={form.max_redemptions}
                    onChange={(e) => setForm((f) => ({ ...f, max_redemptions: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Scope</Label>
                  <Select
                    value={form.applies_to}
                    onValueChange={(v) => setForm((f) => ({ ...f, applies_to: v as FormState['applies_to'] }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="subscription">Subscription checkout</SelectItem>
                      <SelectItem value="all">All (reserved)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Valid from</Label>
                  <Input type="date" value={form.valid_from} onChange={(e) => setForm((f) => ({ ...f, valid_from: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Valid until</Label>
                  <Input type="date" value={form.valid_until} onChange={(e) => setForm((f) => ({ ...f, valid_until: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Limit to plans (optional)</Label>
                <p className="text-xs text-muted-foreground">Leave unchecked for all paid plans.</p>
                <div className="rounded-lg border border-border p-3 space-y-2 max-h-40 overflow-y-auto">
                  {plans.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No plans in catalog.</p>
                  ) : (
                    plans.map((p) => (
                      <label key={p.id} className="flex items-center gap-2 text-sm cursor-pointer">
                        <Checkbox checked={form.plan_ids.includes(p.id)} onCheckedChange={() => togglePlan(p.id)} />
                        <span>{p.name}</span>
                      </label>
                    ))
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <Label>Active</Label>
                  <p className="text-xs text-muted-foreground">Inactive codes cannot be applied.</p>
                </div>
                <Switch checked={form.is_active} onCheckedChange={(v) => setForm((f) => ({ ...f, is_active: v }))} />
              </div>
            </div>
          </ScrollArea>
          <DialogFooter className="px-6 py-4 border-t border-border">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : editing ? 'Save' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete coupon?</DialogTitle>
            <DialogDescription>
              {deleteTarget ? `Remove ${deleteTarget.code} permanently. Past payments are unchanged.` : ''}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={deleting}>
              {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
