declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  order_id: string;
  name: string;
  description?: string;
  handler: (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => void;
  modal?: { ondismiss?: () => void };
  prefill?: { email?: string; name?: string };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: () => void) => void;
}

const SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';
let scriptLoaded: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (scriptLoaded) return scriptLoaded;
  scriptLoaded = new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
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
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Razorpay checkout'));
    document.head.appendChild(script);
  });
  return scriptLoaded;
}

export interface OpenCheckoutParams {
  keyId: string;
  orderId: string;
  amount: number;
  planName: string;
  userEmail?: string;
  userName?: string;
  onSuccess: (paymentId: string, orderId: string, signature: string) => void | Promise<void>;
  onDismiss?: () => void;
}

export async function openRazorpayCheckout(params: OpenCheckoutParams): Promise<void> {
  await loadScript();
  if (!window.Razorpay) throw new Error('Razorpay not available');

  const rzp = new window.Razorpay({
    key: params.keyId,
    amount: params.amount,
    order_id: params.orderId,
    name: 'GymPoint',
    description: params.planName,
    prefill: {
      email: params.userEmail ?? undefined,
      name: params.userName ?? undefined,
    },
    handler: (response) => {
      params.onSuccess(response.razorpay_payment_id, response.razorpay_order_id, response.razorpay_signature);
    },
    modal: {
      ondismiss: params.onDismiss,
    },
  });
  rzp.open();
}
