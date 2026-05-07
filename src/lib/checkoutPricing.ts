import type { PricingPlan } from '@/services/endpoints';

export type BillingMode = 'monthly' | 'yearly';
export type DurationMonths = 1 | 3 | 6 | 12;

/** Keep in sync with backend `planPricingFromDoc.js` + `razorpayController.createOrder`. */
const YEARLY_VS_MONTHLY_FACTOR = 0.83;

/**
 * Infer paise from display strings like "₹1,499" when `amount_paise` is missing in DB.
 */
export function parsePriceDisplayToPaise(display: string | null | undefined): number {
  if (display == null || display === '') return 0;
  const s = String(display).replace(/,/g, '').replace(/\u00a0/g, ' ').trim();
  const m = s.match(/(?:[\u20B9₹]|INR\s*|Rs\.?\s*)(\d+(?:\.\d{1,2})?)/i);
  if (!m) return 0;
  const major = Number(m[1]);
  if (!Number.isFinite(major) || major <= 0) return 0;
  const paise = Math.round(major * 100);
  return paise >= 100 ? paise : 0;
}

/**
 * Parses paise from API/DB quirks: plain number, numeric string, Mongo extended JSON
 * (`$numberDecimal`, `$numberLong`, …) after JSON serialization.
 */
export function parsePaiseFromApi(v: unknown): number {
  if (v == null || v === '') return 0;
  if (typeof v === 'number' && Number.isFinite(v)) return Math.round(v);
  if (typeof v === 'string') {
    const n = parseInt(v.replace(/[, ]/g, ''), 10);
    return Number.isFinite(n) ? n : 0;
  }
  if (typeof v === 'object' && v !== null) {
    const o = v as Record<string, unknown>;
    if (typeof o.$numberDecimal === 'string') {
      const n = Math.round(Number(o.$numberDecimal));
      return Number.isFinite(n) ? n : 0;
    }
    if (typeof o.$numberLong === 'string') {
      const n = parseInt(o.$numberLong, 10);
      return Number.isFinite(n) ? n : 0;
    }
    if (typeof o.$numberInt === 'string' || typeof o.$numberInt === 'number') {
      const raw = o.$numberInt;
      const n = typeof raw === 'number' ? raw : parseInt(String(raw), 10);
      return Number.isFinite(n) ? n : 0;
    }
  }
  return 0;
}

/** Handles number, extended JSON, then `price_display` (e.g. ₹1,499) if DB paise missing. */
export function planAmountPaise(plan: PricingPlan | null | undefined): number {
  const d = parsePaiseFromApi(plan?.amount_paise as unknown);
  if (d >= 100) return d;
  return parsePriceDisplayToPaise(plan?.price_display ?? undefined);
}

/** Yearly paise field, then `annual_display` / `annual_display_alt` if needed. */
export function planYearlyAmountPaise(plan: PricingPlan | null | undefined): number {
  const d = parsePaiseFromApi(plan?.yearly_amount_paise as unknown);
  if (d >= 100) return d;
  const a = parsePriceDisplayToPaise(plan?.annual_display ?? undefined);
  if (a >= 100) return a;
  return parsePriceDisplayToPaise(plan?.annual_display_alt ?? undefined);
}

export function isPlanPayableOnline(plan: PricingPlan | null | undefined): boolean {
  return planAmountPaise(plan) >= 100;
}

export function computeOrderAmountPaise(
  plan: PricingPlan,
  billingMode: BillingMode,
  durationMonths: DurationMonths,
): number {
  const monthly = planAmountPaise(plan);
  if (monthly < 100) return 0;
  if (billingMode === 'yearly') {
    const y = planYearlyAmountPaise(plan);
    if (y >= 100) return y;
    return Math.round(monthly * 12 * YEARLY_VS_MONTHLY_FACTOR);
  }
  return Math.round(monthly * durationMonths);
}

export function formatInrFromPaise(paise: number): string {
  if (!Number.isFinite(paise) || paise < 0) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

export function formatInrFromPaiseWithDecimals(paise: number): string {
  if (!Number.isFinite(paise) || paise < 0) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(paise / 100);
}
