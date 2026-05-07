import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type NotificationType =
  | 'verification'
  | 'security'
  | 'billing'
  | 'support'
  | 'system'
  | 'content'
  | 'analytics';

export type NotificationPriority = 'low' | 'normal' | 'high' | 'critical';

export type NotificationItem = {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  priority: NotificationPriority;
  createdAt: string; // ISO
  readAt?: string | null;
  /** Optional deep link (e.g. /dashboard/verification-requests) */
  href?: string;
};

type NotificationsContextValue = {
  items: NotificationItem[];
  unreadCount: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
  remove: (id: string) => void;
  clear: () => void;
  add: (n: Omit<NotificationItem, 'id' | 'createdAt'> & { id?: string; createdAt?: string }) => void;
  recent: (count: number) => NotificationItem[];
};

function inboxStorageKey(userId: string) {
  return `gympoint_notifications_v1_u_${userId}`;
}

const NotificationsContext = createContext<NotificationsContextValue | undefined>(undefined);

function safeParse(json: string | null): NotificationItem[] {
  if (!json) return [];
  try {
    const raw = JSON.parse(json) as unknown;
    if (!Array.isArray(raw)) return [];
    return raw.filter(Boolean) as NotificationItem[];
  } catch {
    return [];
  }
}

function loadInbox(userId: string | null): NotificationItem[] {
  if (typeof window === 'undefined' || !userId) return [];
  return safeParse(localStorage.getItem(inboxStorageKey(userId))).sort((a, b) =>
    a.createdAt < b.createdAt ? 1 : -1,
  );
}

/**
 * In-app inbox persisted per signed-in user (`userId`). Parent should remount with `key={userId}`
 * when the account changes so state never mixes between users.
 */
export function NotificationsProvider({
  children,
  userId,
}: {
  children: ReactNode;
  /** Mongo / API user id as string, or null when signed out */
  userId: string | null;
}) {
  const [items, setItems] = useState<NotificationItem[]>(() => loadInbox(userId));

  useEffect(() => {
    setItems(loadInbox(userId));
  }, [userId]);

  useEffect(() => {
    if (!userId || typeof window === 'undefined') return;
    try {
      localStorage.setItem(inboxStorageKey(userId), JSON.stringify(items));
    } catch {
      // QuotaExceededError — keep in-memory list only
    }
  }, [items, userId]);

  const unreadCount = useMemo(() => items.filter((n) => !n.readAt).length, [items]);

  const markRead = useCallback((id: string) => {
    const now = new Date().toISOString();
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, readAt: n.readAt ? n.readAt : now } : n)));
  }, []);

  const markAllRead = useCallback(() => {
    const now = new Date().toISOString();
    setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt ? n.readAt : now })));
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const add = useCallback(
    (n: Omit<NotificationItem, 'id' | 'createdAt'> & { id?: string; createdAt?: string }) => {
      if (!userId) return;
      const id = n.id || `n_${Math.random().toString(36).slice(2)}_${Date.now()}`;
      const createdAt = n.createdAt || new Date().toISOString();
      const item: NotificationItem = {
        id,
        createdAt,
        readAt: null,
        ...n,
      };
      setItems((prev) => [item, ...prev].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)));
    },
    [userId],
  );

  const recent = useCallback(
    (count: number) => items.slice(0, Math.max(0, count || 0)),
    [items],
  );

  const value = useMemo<NotificationsContextValue>(
    () => ({ items, unreadCount, markRead, markAllRead, remove, clear, add, recent }),
    [items, unreadCount, markRead, markAllRead, remove, clear, add, recent],
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationsProvider');
  return ctx;
}
