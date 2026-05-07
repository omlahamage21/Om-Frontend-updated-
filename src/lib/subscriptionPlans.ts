import { planAmountPaise, planYearlyAmountPaise } from '@/lib/checkoutPricing';
import { pricingService, type PricingPlan } from '@/services/endpoints';

function normalizePlanRaw(raw: unknown): PricingPlan | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  let id = p.id != null ? String(p.id) : '';
  if (!id && p._id != null) id = String(p._id);
  if (!id) return null;
  const stub = { ...(p as PricingPlan), id };
  const ap = planAmountPaise(stub);
  const yp = planYearlyAmountPaise(stub);
  return {
    ...stub,
    amount_paise: ap >= 100 ? ap : null,
    yearly_amount_paise: yp >= 100 ? yp : null,
  };
}

function normalizePlansPayload(data: unknown): PricingPlan[] {
  if (!Array.isArray(data)) return [];
  const out: PricingPlan[] = [];
  for (const raw of data) {
    const n = normalizePlanRaw(raw);
    if (n) out.push(n);
  }
  return out;
}

function sortPlans(list: PricingPlan[]): PricingPlan[] {
  return [...list].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

/**
 * Same catalog as Master Admin → Plans & Pricing.
 * Uses GET /plans first when logged in (full fields + correct amounts). Calls GET /plans/public
 * only if that fails or returns an empty list — cuts duplicate requests that trigger API rate limits.
 */
export async function fetchSubscriptionPlans(): Promise<PricingPlan[]> {
  let authList: PricingPlan[] = [];
  try {
    const res = await pricingService.list();
    authList = normalizePlansPayload(res.data);
  } catch {
    // not authenticated as gym_admin/master, or network — fall through to public
  }

  if (authList.length > 0) {
    return sortPlans(authList);
  }

  try {
    const res = await pricingService.getPublic();
    return sortPlans(normalizePlansPayload(res.data));
  } catch {
    return [];
  }
}
