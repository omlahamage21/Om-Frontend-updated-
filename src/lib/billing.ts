import type { Gym } from '@/services/endpoints';

export type BillingState = 'active' | 'trial' | 'grace' | 'expired';

const GRACE_DAYS = 3;

/** Auto “choose plan” / renewal modal only when this many days of paid access remain (or fewer). */
export const RENEWAL_REMINDER_DAYS = 7;

export function isActivePaidOutsideRenewalWindow(billing: {
  state: BillingState;
  daysLeft: number | null;
}): boolean {
  return billing.state === 'active' && billing.daysLeft != null && billing.daysLeft > RENEWAL_REMINDER_DAYS;
}

export function isInPaidRenewalWindow(billing: { state: BillingState; daysLeft: number | null }): boolean {
  return (
    billing.state === 'active' &&
    billing.daysLeft != null &&
    billing.daysLeft <= RENEWAL_REMINDER_DAYS &&
    billing.daysLeft >= 0
  );
}

function toDate(value: unknown): Date | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

export function computeBillingState(gym: Gym | null | undefined): {
  state: BillingState;
  subscriptionExpiry: Date | null;
  trialExpiresAt: Date | null;
  graceExpiresAt: Date | null;
  daysLeft: number | null;
} {
  const now = Date.now();
  const subscriptionExpiry = toDate(gym?.subscription_expiry);
  if (subscriptionExpiry && subscriptionExpiry.getTime() > now) {
    const msLeft = subscriptionExpiry.getTime() - now;
    return {
      state: 'active',
      subscriptionExpiry,
      trialExpiresAt: toDate(gym?.trial_expires_at),
      graceExpiresAt: null,
      daysLeft: Math.max(0, Math.ceil(msLeft / (24 * 60 * 60 * 1000))),
    };
  }

  const trialExpiresAt = toDate(gym?.trial_expires_at);
  if (trialExpiresAt) {
    const graceExpiresAt = new Date(trialExpiresAt.getTime() + GRACE_DAYS * 24 * 60 * 60 * 1000);
    if (trialExpiresAt.getTime() > now) {
      const msLeft = trialExpiresAt.getTime() - now;
      return { state: 'trial', subscriptionExpiry, trialExpiresAt, graceExpiresAt, daysLeft: Math.max(0, Math.ceil(msLeft / 86400000)) };
    }
    if (graceExpiresAt.getTime() > now) {
      const msLeft = graceExpiresAt.getTime() - now;
      return { state: 'grace', subscriptionExpiry, trialExpiresAt, graceExpiresAt, daysLeft: Math.max(0, Math.ceil(msLeft / 86400000)) };
    }
    return { state: 'expired', subscriptionExpiry, trialExpiresAt, graceExpiresAt, daysLeft: 0 };
  }

  return { state: 'expired', subscriptionExpiry, trialExpiresAt: null, graceExpiresAt: null, daysLeft: null };
}

export function formatDateShort(d: Date | null): string {
  if (!d) return '—';
  try {
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

