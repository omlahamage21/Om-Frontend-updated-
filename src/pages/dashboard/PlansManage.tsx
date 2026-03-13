import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Loader2,
  CreditCard,
  Plus,
  Pencil,
  Trash2,
  MoreHorizontal,
  IndianRupee,
  Star,
} from 'lucide-react';
import { pricingService, type PricingPlan } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';

type PlanForm = {
  name: string;
  price_display: string;
  period_label: string;
  annual_display: string;
  annual_display_alt: string;
  description: string;
  features: string[];
  cta_label: string;
  is_featured: boolean;
  sort_order: number;
  amount_paise: string;
};

const emptyForm: PlanForm = {
  name: '',
  price_display: '',
  period_label: '/month',
  annual_display: '',
  annual_display_alt: '',
  description: '',
  features: [''],
  cta_label: '',
  is_featured: false,
  sort_order: 0,
  amount_paise: '',
};

function planToForm(p: PricingPlan | null): PlanForm {
  if (!p) return { ...emptyForm };
  return {
    name: p.name,
    price_display: p.price_display ?? '',
    period_label: p.period_label ?? '/month',
    annual_display: p.annual_display ?? '',
    annual_display_alt: p.annual_display_alt ?? '',
    description: p.description ?? '',
    features: p.features?.length ? p.features : [''],
    cta_label: p.cta_label ?? '',
    is_featured: p.is_featured ?? false,
    sort_order: p.sort_order ?? 0,
    amount_paise: p.amount_paise != null ? String(p.amount_paise) : '',
  };
}

function formToPayload(f: PlanForm) {
  const features = f.features.map((s) => s.trim()).filter(Boolean);
  if (!features.length) features.push('Included');
  const payload = {
    name: f.name.trim(),
    price_display: f.price_display.trim(),
    period_label: f.period_label.trim() || '/month',
    annual_display: f.annual_display.trim() || null,
    annual_display_alt: f.annual_display_alt.trim() || null,
    description: f.description.trim(),
    features,
    cta_label: f.cta_label.trim() || null,
    is_featured: f.is_featured,
    sort_order: f.sort_order,
    amount_paise: f.amount_paise.trim() ? parseInt(f.amount_paise, 10) : null,
  };
  return payload;
}

export default function PlansManage() {
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<PricingPlan | null>(null);
  const [form, setForm] = useState<PlanForm>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  const loadPlans = () => {
    setLoading(true);
    pricingService
      .list()
      .then((res) => setPlans(res.data ?? []))
      .catch((err) => {
        toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
        setPlans([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setSelected(null);
    setCreateOpen(true);
  };

  const openEdit = (p: PricingPlan) => {
    setSelected(p);
    setForm(planToForm(p));
    setEditOpen(true);
  };

  const openDelete = (p: PricingPlan) => {
    setSelected(p);
    setDeleteOpen(true);
  };

  const handleCreate = () => {
    if (!form.name.trim() || !form.price_display.trim() || !form.description.trim()) {
      toast({ title: 'Validation', description: 'Name, price and description are required.', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    pricingService
      .create(formToPayload(form))
      .then(() => {
        toast({ title: 'Success', description: 'Plan created.' });
        setCreateOpen(false);
        setForm(emptyForm);
        loadPlans();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setSubmitting(false));
  };

  const handleUpdate = () => {
    if (!selected || !form.name.trim() || !form.price_display.trim() || !form.description.trim()) {
      toast({ title: 'Validation', description: 'Name, price and description are required.', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    pricingService
      .update(selected.id, formToPayload(form))
      .then(() => {
        toast({ title: 'Success', description: 'Plan updated.' });
        setEditOpen(false);
        setSelected(null);
        loadPlans();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setSubmitting(false));
  };

  const handleDelete = () => {
    if (!selected) return;
    setDeleting(true);
    pricingService
      .delete(selected.id)
      .then(() => {
        toast({ title: 'Success', description: 'Plan deleted.' });
        setDeleteOpen(false);
        setSelected(null);
        loadPlans();
      })
      .catch((err) => toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' }))
      .finally(() => setDeleting(false));
  };

  const setFeature = (index: number, value: string) => {
    setForm((prev) => {
      const next = [...prev.features];
      next[index] = value;
      return { ...prev, features: next };
    });
  };

  const addFeature = () => {
    setForm((prev) => ({ ...prev, features: [...prev.features, ''] }));
  };

  const removeFeature = (index: number) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const PlanFormFields = () => (
    <div className="grid gap-4 py-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Plan name *</Label>
          <Input
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Starter Studio"
          />
        </div>
        <div className="space-y-2">
          <Label>Price display *</Label>
          <Input
            value={form.price_display}
            onChange={(e) => setForm((f) => ({ ...f, price_display: e.target.value }))}
            placeholder="e.g. ₹1,499 or Talk to sales"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Period label</Label>
          <Input
            value={form.period_label}
            onChange={(e) => setForm((f) => ({ ...f, period_label: e.target.value }))}
            placeholder="/month"
          />
        </div>
        <div className="space-y-2">
          <Label>Amount (paise) — for Razorpay</Label>
          <Input
            type="number"
            min={100}
            value={form.amount_paise}
            onChange={(e) => setForm((f) => ({ ...f, amount_paise: e.target.value }))}
            placeholder="e.g. 149900 (leave empty for Talk to sales)"
          />
          <p className="text-xs text-muted-foreground">₹1 = 100 paise. Omit for contact-sales plans.</p>
        </div>
      </div>
      <div className="space-y-2">
        <Label>Description *</Label>
        <Textarea
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          placeholder="Short description for the plan"
          rows={3}
        />
      </div>
      <div className="space-y-2">
        <Label>Annual display</Label>
        <Input
          value={form.annual_display}
          onChange={(e) => setForm((f) => ({ ...f, annual_display: e.target.value }))}
          placeholder="e.g. ₹14,990/year (save 17%)"
        />
      </div>
      <div className="space-y-2">
        <Label>Annual display alt</Label>
        <Input
          value={form.annual_display_alt}
          onChange={(e) => setForm((f) => ({ ...f, annual_display_alt: e.target.value }))}
          placeholder="e.g. Billed annually as ₹14,990"
        />
      </div>
      <div className="space-y-2">
        <Label>CTA button label</Label>
        <Input
          value={form.cta_label}
          onChange={(e) => setForm((f) => ({ ...f, cta_label: e.target.value }))}
          placeholder="e.g. Start with Starter Studio"
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Features (one per line)</Label>
          <Button type="button" variant="ghost" size="sm" onClick={addFeature}>
            <Plus className="w-4 h-4 mr-1" /> Add
          </Button>
        </div>
        <div className="space-y-2">
          {form.features.map((feat, i) => (
            <div key={i} className="flex gap-2">
              <Input
                value={feat}
                onChange={(e) => setFeature(i, e.target.value)}
                placeholder={`Feature ${i + 1}`}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0"
                onClick={() => removeFeature(i)}
                disabled={form.features.length <= 1}
              >
                <Trash2 className="w-4 h-4 text-muted-foreground" />
              </Button>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-center justify-between rounded-lg border border-border p-4">
          <div>
            <Label>Featured plan</Label>
            <p className="text-xs text-muted-foreground">Show &quot;Popular&quot; badge</p>
          </div>
          <Switch checked={form.is_featured} onCheckedChange={(v) => setForm((f) => ({ ...f, is_featured: v }))} />
        </div>
        <div className="space-y-2">
          <Label>Sort order</Label>
          <Input
            type="number"
            min={0}
            value={form.sort_order}
            onChange={(e) => setForm((f) => ({ ...f, sort_order: parseInt(e.target.value, 10) || 0 }))}
          />
        </div>
      </div>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">Plans & Pricing</h2>
            <p className="text-muted-foreground text-sm mt-1">Manage pricing plans shown on the public Pricing page. Changes are saved to the database.</p>
          </div>
          <Button onClick={openCreate} className="gradient-primary border-0 text-primary-foreground shrink-0">
            <Plus className="w-4 h-4 mr-2" /> Add plan
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground bg-card border border-border rounded-xl">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading plans…
          </div>
        ) : plans.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-12 text-center text-muted-foreground">
            <CreditCard className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="font-medium">No plans yet</p>
            <p className="text-sm mt-1">Add your first plan to show on the Pricing page.</p>
            <Button onClick={openCreate} variant="outline" className="mt-4">
              <Plus className="w-4 h-4 mr-2" /> Add plan
            </Button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {plans.map((p) => (
              <div
                key={p.id}
                className="bg-card border border-border rounded-xl p-5 shadow-card hover:shadow-elevated transition-all flex flex-col"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <CreditCard className="w-5 h-5 text-primary shrink-0" />
                    <span className="font-display font-semibold text-foreground truncate">{p.name}</span>
                    {p.is_featured && (
                      <Badge className="gradient-primary border-0 text-primary-foreground text-[10px] shrink-0">
                        <Star className="w-3 h-3 mr-0.5" /> Popular
                      </Badge>
                    )}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEdit(p)}>
                        <Pencil className="w-4 h-4 mr-2" /> Edit plan
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => openDelete(p)}
                      >
                        <Trash2 className="w-4 h-4 mr-2" /> Delete plan
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <p className="text-2xl font-bold text-primary mb-1">
                  {p.price_display}
                  <span className="text-sm font-normal text-muted-foreground">{p.period_label}</span>
                </p>
                {p.amount_paise != null && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <IndianRupee className="w-3 h-3" /> {(p.amount_paise / 100).toLocaleString('en-IN')}/mo (Razorpay)
                  </p>
                )}
                <p className="text-sm text-muted-foreground line-clamp-2 mt-2">{p.description}</p>
                <ul className="mt-3 space-y-1 text-xs text-muted-foreground flex-1">
                  {(p.features ?? []).slice(0, 4).map((f, i) => (
                    <li key={i}>• {f}</li>
                  ))}
                  {(p.features?.length ?? 0) > 4 && (
                    <li className="text-muted-foreground/80">+{(p.features?.length ?? 0) - 4} more</li>
                  )}
                </ul>
                <div className="mt-4 pt-3 border-t border-border flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(p)}>
                    <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
                  </Button>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => openDelete(p)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto max-w-lg">
            <DialogHeader>
              <DialogTitle>Add plan</DialogTitle>
              <DialogDescription>Create a new pricing plan. It will appear on the public Pricing page.</DialogDescription>
            </DialogHeader>
            <PlanFormFields />
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create plan'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto max-w-lg">
            <DialogHeader>
              <DialogTitle>Edit plan</DialogTitle>
              <DialogDescription>{selected ? `Update "${selected.name}"` : ''}</DialogDescription>
            </DialogHeader>
            <PlanFormFields />
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
              <Button onClick={handleUpdate} disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save changes'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete plan</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete &quot;{selected?.name}&quot;? This will remove it from the Pricing page and cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete plan'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
