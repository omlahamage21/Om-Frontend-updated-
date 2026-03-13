import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { Card } from '@/components/ui/card';
import { Quote, Plus, Pencil, Trash2, Loader2, Star, User } from 'lucide-react';
import { testimonialService, type Testimonial } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { useToast } from '@/hooks/use-toast';

const defaultForm = {
  name: '',
  role: '',
  text: '',
  rating: 5,
  image: '',
  sort_order: 0,
};

export default function Testimonials() {
  const [list, setList] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [toDelete, setToDelete] = useState<Testimonial | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  const loadList = () => {
    setLoading(true);
    testimonialService
      .list()
      .then((res) => setList(Array.isArray(res.data) ? res.data : []))
      .catch((err) => {
        toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
        setList([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadList();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(defaultForm);
    setFormOpen(true);
  };

  const openEdit = (t: Testimonial) => {
    setEditing(t);
    setForm({
      name: t.name,
      role: t.role ?? '',
      text: t.text,
      rating: t.rating ?? 5,
      image: t.image ?? '',
      sort_order: t.sort_order ?? 0,
    });
    setFormOpen(true);
  };

  const handleSubmit = () => {
    if (!form.name.trim()) {
      toast({ title: 'Validation', description: 'Name is required', variant: 'destructive' });
      return;
    }
    if (!form.text.trim()) {
      toast({ title: 'Validation', description: 'Quote text is required', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    const payload = {
      name: form.name.trim(),
      role: form.role.trim() || undefined,
      text: form.text.trim(),
      rating: form.rating,
      image: form.image.trim() || undefined,
      sort_order: form.sort_order,
    };
    (editing
      ? testimonialService.update(editing.id, payload)
      : testimonialService.create(payload)
    )
      .then(() => {
        toast({ title: 'Success', description: editing ? 'Testimonial updated.' : 'Testimonial added.' });
        setFormOpen(false);
        loadList();
      })
      .catch((err) =>
        toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' })
      )
      .finally(() => setSubmitting(false));
  };

  const handleDelete = () => {
    if (!toDelete) return;
    setDeleting(true);
    testimonialService
      .delete(toDelete.id)
      .then(() => {
        toast({ title: 'Success', description: 'Testimonial removed.' });
        setDeleteOpen(false);
        setToDelete(null);
        loadList();
      })
      .catch((err) =>
        toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' })
      )
      .finally(() => setDeleting(false));
  };

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground truncate">Testimonials</h2>
            <p className="text-muted-foreground text-sm">Manage testimonials shown on the home page — Loved by Gym Owners</p>
          </div>
          <Button onClick={openCreate} className="gradient-primary border-0 text-primary-foreground shrink-0">
            <Plus className="w-4 h-4 mr-2" /> Add Testimonial
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : list.length === 0 ? (
          <Card className="p-12 text-center border-border">
            <Quote className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="font-display text-lg font-semibold text-foreground mb-2">No testimonials yet</h3>
            <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
              Add testimonials from gym owners and trainers to display on your home page.
            </p>
            <Button onClick={openCreate} className="gradient-primary border-0 text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" /> Add your first testimonial
            </Button>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((t) => (
              <Card key={t.id} className="p-6 border-border flex flex-col">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating ?? 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-foreground/80 text-sm leading-relaxed italic flex-1 line-clamp-4">&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center gap-3 mt-4 pt-4 border-t border-border">
                  {t.image ? (
                    <img src={t.image} alt={t.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-border" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-5 h-5 text-primary" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground text-sm truncate">{t.name}</p>
                    {t.role && <p className="text-muted-foreground text-xs truncate">{t.role}</p>}
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(t)}>
                    <Pencil className="w-3.5 h-3.5 mr-1.5" /> Edit
                  </Button>
                  <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => { setToDelete(t); setDeleteOpen(true); }}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        <Dialog open={formOpen} onOpenChange={setFormOpen}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? 'Edit Testimonial' : 'Add Testimonial'}</DialogTitle>
              <DialogDescription>
                {editing ? 'Update the testimonial. Changes will appear on the home page.' : 'Add a new testimonial to show in the "Loved by Gym Owners" section on the home page.'}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="t-name">Name *</Label>
                <Input
                  id="t-name"
                  placeholder="e.g. Rajesh Kumar"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="t-role">Role / Title</Label>
                <Input
                  id="t-role"
                  placeholder="e.g. Gym Owner, PowerFit"
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="t-text">Quote / Testimonial text *</Label>
                <Textarea
                  id="t-text"
                  placeholder="What they said about GymPoint..."
                  value={form.text}
                  onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))}
                  rows={4}
                  className="resize-none"
                />
              </div>
              <div className="grid gap-2">
                <Label>Rating</Label>
                <Select value={String(form.rating)} onValueChange={(v) => setForm((f) => ({ ...f, rating: parseInt(v, 10) }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <SelectItem key={n} value={String(n)}>{n} star{n > 1 ? 's' : ''}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="t-image">Photo URL (optional)</Label>
                <Input
                  id="t-image"
                  type="url"
                  placeholder="https://..."
                  value={form.image}
                  onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="t-sort">Sort order</Label>
                <Input
                  id="t-sort"
                  type="number"
                  min={0}
                  value={form.sort_order}
                  onChange={(e) => setForm((f) => ({ ...f, sort_order: parseInt(e.target.value, 10) || 0 }))}
                />
                <p className="text-xs text-muted-foreground">Lower numbers appear first on the home page.</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
              <Button onClick={handleSubmit} disabled={submitting} className="gradient-primary border-0 text-primary-foreground">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : editing ? 'Update' : 'Add Testimonial'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={deleteOpen} onOpenChange={(open) => { setDeleteOpen(open); if (!open) setToDelete(null); }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Remove testimonial</DialogTitle>
              <DialogDescription>
                Are you sure you want to remove the testimonial from &quot;{toDelete?.name}&quot;? It will no longer appear on the home page.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Remove'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
