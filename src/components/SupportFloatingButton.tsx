import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
import { Headphones, X, Send, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { ticketService } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { toast } from 'sonner';

export default function SupportFloatingButton() {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const [form, setForm] = useState({
    subject: '',
    category: 'general',
    message: '',
    email: '',
    name: '',
  });

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const handleOpen = () => {
    setOpen(true);
    if (user) {
      setForm((f) => ({ ...f, email: user.email || f.email, name: user.name || f.name }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim() || !form.email.trim()) {
      toast.error('Please fill subject, email and message.');
      return;
    }
    setSubmitting(true);
    try {
      await ticketService.create({
        subject: form.subject.trim(),
        category: form.category,
        message: form.message.trim(),
        email: form.email.trim(),
        name: form.name.trim() || undefined,
      });
      toast.success('Support ticket submitted. We will get back to you soon.');
      setForm((f) => ({ ...f, subject: '', message: '' }));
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative z-10 w-[90%] max-w-[400px] md:w-[92vw] md:max-w-[500px] max-h-[80vh] overflow-hidden bg-card border border-border rounded-2xl shadow-elevated flex flex-col">
            <div className="flex items-center justify-between p-6 pb-4 border-b border-border/60">
              <h3 className="font-display text-lg font-semibold text-foreground flex items-center gap-2">
                <Headphones className="w-5 h-5 text-primary" /> Support
              </h3>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            <div className="overflow-y-auto px-6 pb-6">
              <p className="text-sm text-muted-foreground my-4">
                Submit a ticket and our team will respond shortly. You can also <Link to="/contact" className="text-primary hover:underline" onClick={() => setOpen(false)}>contact us</Link>.
              </p>
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="space-y-1.5">
                  <Label>Subject</Label>
                  <Input value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} placeholder="Brief subject" required className="bg-background" />
                </div>
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                    <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="technical">Technical</SelectItem>
                      <SelectItem value="billing">Billing</SelectItem>
                      <SelectItem value="feature">Feature request</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Your name</Label>
                  <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Name" className="bg-background" />
                </div>
                <div className="space-y-1.5">
                  <Label>Email</Label>
                  <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="you@example.com" required className="bg-background" />
                </div>
                <div className="space-y-1.5">
                  <Label>Message</Label>
                  <Textarea value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} placeholder="Describe your issue or question…" rows={4} required className="bg-background resize-none" />
                </div>
                <Button type="submit" className="w-full gradient-primary border-0 text-primary-foreground" disabled={submitting}>
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4 mr-2" /> Submit ticket</>}
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
