import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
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
import { Headphones, X, Send, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { ticketService } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { toast } from 'sonner';

const INITIAL_FORM = {
  subject: '',
  category: 'general',
  priority: 'medium',
  message: '',
  email: '',
  name: '',
  phone: '',
  company: '',
  gym_name: '',
  preferred_contact: 'email',
};

export default function SupportFloatingButton() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const [form, setForm] = useState(INITIAL_FORM);

  const pageUrl = useMemo(() => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}${location.pathname}`;
    }
    return location.pathname;
  }, [location.pathname]);

  const handleOpen = () => {
    setOpen(true);
    setForm((f) => ({
      ...f,
      email: user?.email || f.email,
      name: user?.name || f.name,
      gym_name: user?.gym_name || f.gym_name,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.subject.trim() || !form.message.trim() || !form.email.trim() || !form.name.trim()) {
      toast.error('Please fill name, subject, email, and message.');
      return;
    }

    setSubmitting(true);

    const requestPayload = {
      subject: form.subject.trim(),
      category: form.category,
      priority: form.priority as 'low' | 'medium' | 'high' | 'urgent',
      preferred_contact: form.preferred_contact as 'email' | 'phone' | 'whatsapp',
      message: form.message.trim(),
      email: form.email.trim(),
      name: form.name.trim(),
      phone: form.phone.trim() || undefined,
      company: form.company.trim() || undefined,
      gym_name: form.gym_name.trim() || undefined,
      page_url: pageUrl,
    };

    try {
      await ticketService.create(requestPayload);
      toast.success('Support request submitted successfully. A confirmation email has been sent.');
      setForm((f) => ({
        ...INITIAL_FORM,
        email: f.email,
        name: f.name,
        gym_name: f.gym_name,
      }));
      setOpen(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to submit ticket.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full gradient-primary shadow-lg hover:shadow-xl flex items-center justify-center text-primary-foreground transition-all hover:scale-105"
        aria-label="Support"
      >
        <Headphones className="w-6 h-6" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="absolute inset-0 bg-foreground/40" onClick={() => setOpen(false)} />
          <div className="relative w-full sm:max-w-3xl lg:max-w-4xl max-h-[84vh] overflow-y-auto scrollbar-hide bg-card border border-border rounded-t-2xl sm:rounded-2xl shadow-elevated p-5 sm:p-6 lg:p-7">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg sm:text-xl font-semibold text-foreground flex items-center gap-2">
                <Headphones className="w-5 h-5 text-primary" /> Priority Support Desk
              </h3>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>

            <p className="text-sm text-muted-foreground mb-5">
              Submit a detailed request and our team will respond with structured updates. You can also{' '}
              <Link to="/contact" className="text-primary hover:underline" onClick={() => setOpen(false)}>
                contact us
              </Link>{' '}
              for sales queries.
            </p>

            <div className="mb-4 rounded-xl bg-muted/40 border border-border p-3 text-xs text-muted-foreground flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-primary mt-0.5" />
              <span>Ticket alerts and acknowledgements are sent over email when server SMTP is configured.</span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
              <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-1.5">
                  <Label>Your Name *</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Full name"
                    required
                    className="bg-background"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Email *</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="you@example.com"
                    required
                    className="bg-background"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-1.5">
                  <Label>Phone</Label>
                  <Input
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="+91 98765 43210"
                    className="bg-background"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Gym Name</Label>
                  <Input
                    value={form.gym_name}
                    onChange={(e) => setForm((f) => ({ ...f, gym_name: e.target.value }))}
                    placeholder="Your gym / studio"
                    className="bg-background"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Company</Label>
                <Input
                  value={form.company}
                  onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                  placeholder="Optional"
                  className="bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Subject *</Label>
                <Input
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  placeholder="Brief subject"
                  required
                  className="bg-background"
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                    <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="technical">Technical</SelectItem>
                      <SelectItem value="billing">Billing</SelectItem>
                      <SelectItem value="feature">Feature Request</SelectItem>
                      <SelectItem value="sales">Sales</SelectItem>
                      <SelectItem value="account">Account</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Priority</Label>
                  <Select value={form.priority} onValueChange={(v) => setForm((f) => ({ ...f, priority: v }))}>
                    <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Preferred Contact</Label>
                  <Select value={form.preferred_contact} onValueChange={(v) => setForm((f) => ({ ...f, preferred_contact: v }))}>
                    <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="phone">Phone</SelectItem>
                      <SelectItem value="whatsapp">WhatsApp</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Message *</Label>
                <Textarea
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="Describe your issue, impact, and what you already tried..."
                  rows={4}
                  required
                  className="bg-background resize-none"
                />
                <p className="text-xs text-muted-foreground">Context page: {location.pathname}</p>
              </div>

              <Button type="submit" className="w-full gradient-primary border-0 text-primary-foreground" disabled={submitting}>
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4 mr-2" /> Submit ticket</>}
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
