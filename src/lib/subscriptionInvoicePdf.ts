import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { generateSubscriptionInvoiceNumber } from '@/lib/subscriptionInvoiceNumber';

export type PlatformInvoiceSettings = {
  legal_name?: string | null;
  registered_office?: string | null;
  website?: string | null;
  support_email?: string | null;
  support_phone?: string | null;
  company_gstin?: string | null;
  gst_enabled?: boolean;
  gst_rate_percent?: number;
  invoice_due_days?: number;
  notes_text?: string | null;
  terms_text?: string | null;
  signatory_block?: string | null;
  logo_data_url?: string | null;
};

export type SubscriptionInvoiceInput = {
  gymName: string;
  contactPerson?: string | null;
  customerEmail?: string | null;
  clientPhone?: string | null;
  clientAddress?: string | null;
  clientGstin?: string | null;
  planName: string | null;
  billingMode?: string | null;
  durationMonths?: number | null;
  durationDays?: number | null;
  orderId: string;
  paymentId: string | null;
  amountPaise: number;
  currency: string;
  status: string;
  createdAt: string;
  paidAt: string | null;
  failureReason?: string | null;
};

function fmtDate(d: Date): string {
  try {
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

function formatInrRupee(paise: number, fractionDigits = 2): string {
  const rupees = paise / 100;
  return `₹${new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(rupees)}`;
}

function addDays(d: Date, days: number): Date {
  return new Date(d.getTime() + days * 86400000);
}

/** Professional tax invoice PDF (uses platform settings from Master admin). */
export async function downloadSubscriptionInvoicePdf(
  data: SubscriptionInvoiceInput,
  platform: PlatformInvoiceSettings | null | undefined,
): Promise<void> {
  const p = platform || {};
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const docExt = doc as jsPDF & { lastAutoTable?: { finalY: number } };
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 48;
  let y = margin;

  const paidDate = new Date(data.paidAt || data.createdAt);
  const invNo = await generateSubscriptionInvoiceNumber(data.orderId, data.paymentId, paidDate);
  const durDays = Math.max(1, Math.min(3660, Number(data.durationDays) || 30));
  const periodStart = paidDate;
  const periodEnd = addDays(paidDate, durDays);
  const dueDays = Math.max(0, Math.min(90, Number(p.invoice_due_days) || 7));
  const dueDate = addDays(paidDate, dueDays);

  const totalPaise = data.amountPaise;
  const gstEnabled = Boolean(p.gst_enabled);
  const gstRate = Math.max(0, Math.min(0.4, (Number(p.gst_rate_percent) || 18) / 100));
  let subtotalPaise = totalPaise;
  let gstPaise = 0;
  if (gstEnabled && gstRate > 0) {
    subtotalPaise = Math.round(totalPaise / (1 + gstRate));
    gstPaise = Math.max(0, totalPaise - subtotalPaise);
  }

  // —— Header band + optional logo
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageW, 100, 'F');

  if (p.logo_data_url && /^data:image\//i.test(p.logo_data_url)) {
    try {
      const fmt = p.logo_data_url.includes('image/png') ? 'PNG' : 'JPEG';
      doc.addImage(p.logo_data_url, fmt, margin, 18, 56, 56);
    } catch {
      // ignore bad image
    }
  }

  doc.setTextColor(248, 250, 252);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  const titleX = p.logo_data_url ? margin + 68 : margin;
  doc.text(String(p.legal_name || 'RUDRANSH INFOTECH PRIVATE LIMITED'), titleX, 34);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  const addrLines = doc.splitTextToSize(String(p.registered_office || ''), pageW - titleX - margin);
  doc.text(addrLines, titleX, 48);
  y = 62;
  const meta: string[] = [];
  if (p.website) meta.push(`Website: ${p.website}`);
  if (p.support_email) meta.push(`Email: ${p.support_email}`);
  if (p.company_gstin) meta.push(`GSTIN: ${p.company_gstin}`);
  doc.text(meta.join('   •   '), titleX, y, { maxWidth: pageW - titleX - margin });

  y = 118;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('INVOICE', margin, y);
  y += 22;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Invoice No: ${invNo}`, margin, y);
  doc.text(`Invoice Date: ${fmtDate(paidDate)}`, margin + 200, y);
  y += 14;
  doc.text(`Due Date: ${fmtDate(dueDate)}`, margin, y);
  y += 28;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Bill To', margin, y);
  y += 16;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const billLines = [
    `Client Name: ${data.gymName || '—'}`,
    `Contact Person: ${data.contactPerson || '—'}`,
    `Email: ${data.customerEmail || '—'}`,
    `Phone: ${data.clientPhone || '—'}`,
    `Address: ${data.clientAddress || '—'}`,
    `GSTIN (if applicable): ${data.clientGstin || '—'}`,
  ];
  billLines.forEach((line) => {
    const wrapped = doc.splitTextToSize(line, pageW - 2 * margin);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 12 + 2;
  });
  y += 10;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Subscription Details', margin, y);
  y += 8;

  const cycleLabel =
    data.billingMode === 'yearly' ? 'Yearly' : data.billingMode === 'monthly' ? 'Monthly' : data.billingMode || '—';

  autoTable(doc, {
    startY: y,
    head: [['Description', 'Plan', 'Billing cycle', 'Start date', 'End date', 'Amount (INR)']],
    body: [
      [
        'GymPoint SaaS Subscription',
        data.planName || '—',
        cycleLabel,
        fmtDate(periodStart),
        fmtDate(periodEnd),
        formatInrRupee(totalPaise),
      ],
    ],
    styles: { fontSize: 9, cellPadding: 6 },
    headStyles: { fillColor: [30, 41, 59], textColor: 255, fontStyle: 'bold' },
    margin: { left: margin, right: margin },
  });

  y = (docExt.lastAutoTable?.finalY ?? y) + 20;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Summary', margin, y);
  y += 8;

  const summaryBody: (string | number)[][] = gstEnabled
    ? [
        ['Subtotal (excl. GST)', formatInrRupee(subtotalPaise)],
        [`GST (${(gstRate * 100).toFixed(0)}%)`, formatInrRupee(gstPaise)],
        ['Total amount payable', formatInrRupee(totalPaise)],
      ]
    : [
        ['Subtotal', formatInrRupee(totalPaise)],
        ['GST', 'Not itemized (disabled in platform settings)'],
        ['Total amount payable', formatInrRupee(totalPaise)],
      ];

  autoTable(doc, {
    startY: y,
    head: [['Item', 'Amount']],
    body: summaryBody,
    styles: { fontSize: 9, cellPadding: 5 },
    headStyles: { fillColor: [51, 65, 85], textColor: 255, fontStyle: 'bold' },
    margin: { left: margin, right: margin },
  });

  y = (docExt.lastAutoTable?.finalY ?? y) + 22;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Payment details', margin, y);
  y += 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const payStatus = String(data.status).toLowerCase() === 'paid' ? 'Paid' : 'Pending / Other';
  doc.text(`Payment method: Online (Razorpay)`, margin, y);
  y += 12;
  doc.text(`Payment status: ${payStatus}`, margin, y);
  y += 12;
  doc.text(`Transaction ID: ${data.paymentId || data.orderId}`, margin, y);
  y += 18;

  if (y > pageH - 160) {
    doc.addPage();
    y = margin;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Notes', margin, y);
  y += 12;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const notes = String(p.notes_text || '').trim() || '—';
  const noteLines = doc.splitTextToSize(notes, pageW - 2 * margin);
  doc.text(noteLines, margin, y);
  y += noteLines.length * 11 + 16;

  if (y > pageH - 140) {
    doc.addPage();
    y = margin;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Terms & conditions', margin, y);
  y += 12;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const terms = String(p.terms_text || '').trim() || '—';
  const termLines = doc.splitTextToSize(terms, pageW - 2 * margin);
  doc.text(termLines, margin, y);
  y += termLines.length * 11 + 28;

  if (y > pageH - 72) {
    doc.addPage();
    y = margin;
  }

  const sigRaw = String(p.signatory_block || '').trim();
  if (sigRaw) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    sigRaw.split('\n').forEach((line) => {
      doc.text(line, margin, y);
      y += 14;
    });
  }

  const safe = data.orderId.replace(/[^a-zA-Z0-9_-]/g, '').slice(-16) || 'order';
  doc.save(`GymPoint-subscription-${safe}.pdf`);
}
