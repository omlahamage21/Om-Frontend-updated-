/**
 * Same-origin tab coordination for Razorpay checkout opened in a separate window.
 * Uses BroadcastChannel so we do not rely on window.opener (broken when using noopener).
 */

export const CHECKOUT_BROADCAST_CHANNEL = 'gympoint:billing-checkout-v1';

export type CheckoutBroadcastStatus = 'success' | 'failed' | 'cancelled' | 'verify_failed';

export type CheckoutBroadcastPayload = {
  status: CheckoutBroadcastStatus;
  title: string;
  description?: string;
};

export function broadcastCheckoutResult(payload: CheckoutBroadcastPayload): void {
  try {
    const bc = new BroadcastChannel(CHECKOUT_BROADCAST_CHANNEL);
    bc.postMessage(payload);
    bc.close();
  } catch {
    // Safari private mode / very old browsers
  }
}

/** Try to open checkout in a new tab. Returns false if the browser blocked the popup. */
export function openCheckoutInNewWindow(planId: string, cycle: 'monthly' | 'yearly'): boolean {
  const qs = new URLSearchParams({ planId, cycle, checkoutWindow: '1' });
  const root = (import.meta.env.BASE_URL || '/').replace(/^\/+|\/+$/g, '');
  const pathname = root ? `/${root}/dashboard/billing/checkout` : `/dashboard/billing/checkout`;
  const href = `${window.location.origin}${pathname}?${qs.toString()}`;
  const win = window.open(href, '_blank');
  return !!(win && !win.closed);
}

export function subscribeCheckoutResults(handler: (payload: CheckoutBroadcastPayload) => void): () => void {
  let bc: BroadcastChannel | null = null;
  try {
    bc = new BroadcastChannel(CHECKOUT_BROADCAST_CHANNEL);
    bc.onmessage = (ev: MessageEvent<CheckoutBroadcastPayload>) => {
      const d = ev?.data;
      if (!d || typeof d.status !== 'string' || typeof d.title !== 'string') return;
      handler(d);
    };
  } catch {
    return () => {};
  }
  return () => {
    try {
      bc?.close();
    } catch {
      // ignore
    }
  };
}

/** Best-effort close of a tab that was opened for checkout (must be user-opened via script). */
export function closeCheckoutWindowSoon(): void {
  requestAnimationFrame(() => {
    window.setTimeout(() => {
      try {
        window.close();
      } catch {
        // ignore
      }
    }, 120);
  });
}
