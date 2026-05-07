/**
 * Same deterministic scheme as backend `generateSubscriptionInvoiceNumber`
 * (order + payment + paid instant → SHA-256 → GP-INV-YYYYMMDD-HEX12).
 */
async function sha256HexUtf8(input: string): Promise<string> {
  const enc = new TextEncoder().encode(input);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function generateSubscriptionInvoiceNumber(
  orderId: string,
  paymentId: string | null | undefined,
  paidAt: string | Date,
): Promise<string> {
  let d = paidAt instanceof Date ? paidAt : new Date(paidAt);
  if (Number.isNaN(d.getTime())) d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  const base = `${String(orderId || '')}|${String(paymentId || '')}|${d.toISOString()}`;
  const hex = (await sha256HexUtf8(base)).slice(0, 12).toUpperCase();
  return `GP-INV-${y}${m}${day}-${hex}`;
}
