import type { InvoiceLine } from "@/lib/billing-info";
import { formatCents } from "@/lib/billing";

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Read-only history of a customer's Stripe invoices. We never reconstruct the
 * PDF ourselves — each row links out to the Stripe-hosted invoice / receipt.
 */
export function InvoiceList({ invoices }: { invoices: InvoiceLine[] }) {
  if (invoices.length === 0) {
    return (
      <p className="panel-lede">
        No invoices yet. They&apos;ll appear here after your first payment.
      </p>
    );
  }

  return (
    <div className="mt-4">
      {invoices.map((inv) => (
        <div key={inv.id} className="invoice">
          <div>
            <strong>{fmtDate(inv.createdIso)}</strong>
            <small>{inv.number ?? inv.id}</small>
          </div>
          <strong>{formatCents(inv.amountCents)}</strong>
          <span className="invoice-status" data-status={inv.status}>{inv.status}</span>
          {inv.hostedUrl || inv.pdfUrl ? (
            <a
              href={(inv.hostedUrl ?? inv.pdfUrl) as string}
              target="_blank"
              rel="noopener noreferrer"
              className="p-link"
            >
              View
            </a>
          ) : null}
        </div>
      ))}
    </div>
  );
}
