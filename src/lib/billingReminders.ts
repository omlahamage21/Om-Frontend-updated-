const TRIAL_GRACE_KEY = 'gympoint-billing-remind-until';
const RENEWAL_KEY = 'gympoint-billing-renewal-remind-until';

function snoozeOncePerDay(storageKey: string): boolean {
  try {
    const raw = localStorage.getItem(storageKey);
    const until = raw ? Number(raw) : 0;
    if (until && !Number.isNaN(until) && until > Date.now()) return false;
    localStorage.setItem(storageKey, String(Date.now() + 24 * 60 * 60 * 1000));
    return true;
  } catch {
    return true;
  }
}

/** Trial / grace: at most one auto-nudge per 24h. */
export function shouldShowTrialGraceBillingReminder(): boolean {
  return snoozeOncePerDay(TRIAL_GRACE_KEY);
}

/** Active subscription in last N days before expiry: at most one auto-nudge per 24h. */
export function shouldShowRenewalBillingReminder(): boolean {
  return snoozeOncePerDay(RENEWAL_KEY);
}
