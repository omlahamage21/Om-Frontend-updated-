declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description?: string;
  handler: (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => void;
  modal?: { ondismiss?: () => void };
  prefill?: { email?: string; name?: string };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (payload?: unknown) => void) => void;
}

const SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';
/** Cached in-flight or resolved loader; cleared on failure so the next attempt can retry. */
let scriptLoadPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (scriptLoadPromise) return scriptLoadPromise;
  scriptLoadPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      scriptLoadPromise = null;
      reject(new Error('Razorpay only runs in browser'));
      return;
    }
    if (window.Razorpay) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      if (!window.Razorpay) {
        scriptLoadPromise = null;
        reject(new Error('Razorpay script loaded but checkout is unavailable'));
        return;
      }
      resolve();
    };
    script.onerror = () => {
      scriptLoadPromise = null;
      reject(new Error('Failed to load Razorpay checkout. Check your network or ad blockers.'));
    };
    document.head.appendChild(script);
  });
  return scriptLoadPromise;
}

export interface OpenCheckoutParams {
  keyId: string;
  orderId: string;
  amount: number;
  currency?: string;
  planName: string;
  userEmail?: string;
  userName?: string;
  onSuccess: (paymentId: string, orderId: string, signature: string) => void | Promise<void>;
  onFailure?: (reason: string, payload?: unknown) => void;
  onDismiss?: () => void;
}

export async function openRazorpayCheckout(params: OpenCheckoutParams): Promise<void> {
  await loadScript();
  if (!window.Razorpay) throw new Error('Razorpay not available');

  const amount = Math.round(Number(params.amount));
  if (!Number.isFinite(amount) || amount < 100) {
    throw new Error('Invalid payment amount from server');
  }
  const currency = (params.currency || 'INR').toUpperCase();

  const rzp = new window.Razorpay({
    key: params.keyId,
    amount,
    currency,
    order_id: params.orderId,
    name: 'GymPoint',
    description: params.planName,
    prefill: {
      email: params.userEmail ?? undefined,
      name: params.userName ?? undefined,
    },
    handler: (response) => {
      void Promise.resolve(
        params.onSuccess(response.razorpay_payment_id, response.razorpay_order_id, response.razorpay_signature),
      ).catch(() => {
        params.onFailure?.('Something went wrong after payment. If money was debited, contact support with your receipt.');
      });
    },
    modal: {
      ondismiss: () => {
        params.onDismiss?.();
      },
    },
  });

  // Capture explicit payment failures (separate from modal dismiss).
  rzp.on('payment.failed', (payload: { error?: { description?: string; reason?: string; code?: string } }) => {
    const reason =
      payload?.error?.description ||
      payload?.error?.reason ||
      payload?.error?.code ||
      'Payment failed';
    params.onFailure?.(String(reason).slice(0, 512), payload);
  });

  try {
    rzp.open();
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Could not open Razorpay checkout';
    throw new Error(msg);
  }
}
