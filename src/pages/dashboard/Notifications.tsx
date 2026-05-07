import DashboardLayout from '@/components/DashboardLayout';
import { useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/contexts/NotificationsContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Bell, CheckCircle, Trash2 } from 'lucide-react';

export default function Notifications() {
  const { user } = useAuth();
  const { items, unreadCount, markRead, markAllRead, remove, clear } = useNotifications();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | 'unread' | 'read'>('all');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'priority'>('newest');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = items;
    if (status === 'unread') list = list.filter((n) => !n.readAt);
    if (status === 'read') list = list.filter((n) => !!n.readAt);
    if (q) {
      list = list.filter((n) => {
        const hay = `${n.title} ${n.message} ${n.type} ${n.priority}`.toLowerCase();
        return hay.includes(q);
      });
    }
    const prioRank: Record<string, number> = { critical: 4, high: 3, normal: 2, low: 1 };
    if (sort === 'newest') return [...list].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    if (sort === 'oldest') return [...list].sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1));
    return [...list].sort((a, b) => (prioRank[b.priority] ?? 0) - (prioRank[a.priority] ?? 0));
  }, [items, query, status, sort]);

  return (
    <DashboardLayout>
      <div className="w-full max-w-full min-w-0 space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground">Notifications</h2>
            <p className="text-muted-foreground text-sm sm:text-base">
              Your personal inbox on this browser — only actions tied to your signed-in account (
              {user?.email || user?.name || 'you'}) appear here. Other users on this device have their own inbox.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{unreadCount} unread</Badge>
            <Button variant="outline" onClick={() => markAllRead()} disabled={unreadCount === 0}>
              <CheckCircle className="w-4 h-4 mr-2" /> Mark all read
            </Button>
            <Button variant="destructive" onClick={() => clear()} disabled={items.length === 0}>
              <Trash2 className="w-4 h-4 mr-2" /> Clear
            </Button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
          <div className="flex-1 min-w-0">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notifications (title, message, type, priority)…"
              className="bg-card"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={status} onValueChange={(v) => setStatus(v as any)}>
              <SelectTrigger className="w-full sm:w-[160px] bg-card">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="unread">Unread</SelectItem>
                <SelectItem value="read">Read</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sort} onValueChange={(v) => setSort(v as any)}>
              <SelectTrigger className="w-full sm:w-[180px] bg-card">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest first</SelectItem>
                <SelectItem value="oldest">Oldest first</SelectItem>
                <SelectItem value="priority">Highest priority</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-card">
          {filtered.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="font-medium text-foreground">No notifications found</p>
              <p className="text-sm text-muted-foreground mt-1">
                Try adjusting your search or filters.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {filtered.map((n) => (
                <li key={n.id} className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {!n.readAt && <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />}
                        <div className="font-semibold text-foreground truncate">{n.title}</div>
                        <Badge variant="secondary" className="capitalize">{n.type}</Badge>
                        <Badge variant={n.priority === 'critical' || n.priority === 'high' ? 'destructive' : 'secondary'} className="capitalize">
                          {n.priority}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground mt-2">{n.message}</div>
                      <div className="text-xs text-muted-foreground mt-3">
                        {new Date(n.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button variant="outline" size="sm" onClick={() => markRead(n.id)} disabled={!!n.readAt}>
                        Mark read
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => remove(n.id)} className="text-destructive hover:text-destructive">
                        Delete
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
