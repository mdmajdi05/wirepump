import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import QuoteButton from "./QuoteButton";

interface MissingPartRfqCardProps {
  searchTerm: string;
}

/**
 * Standalone off-catalog RFQ fallback card.
 *
 * Shown when a user searches for a part number / NSN / keyword that does not
 * exist in the live catalog or local fallback dataset. Kept separate from
 * CatalogBrowser so the "not found" RFQ sourcing workflow can evolve independently.
 */
export default function MissingPartRfqCard({
  searchTerm,
}: MissingPartRfqCardProps) {
  return (
    <div className="space-y-3">
      <p className="text-xs leading-relaxed text-muted">
        We prepared a part-number RFQ card for{" "}
        <span className="font-mono font-semibold text-navy">{searchTerm}</span>.
        Send it to our sourcing desk to confirm condition, documentation,
        availability, and lead time in writing.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <article
          data-rfq-fallback
          className="group flex h-full flex-col overflow-hidden rounded-2xl border border-accent/50 bg-white shadow-card"
        >
          <div className="flex items-start justify-between gap-3 border-b border-border/60 bg-gradient-to-br from-accent-soft via-white to-surface px-4 py-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-accent shadow-sm">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1 text-right">
              <span className="inline-block max-w-full truncate rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold tracking-wider text-navy-deep uppercase">
                RFQ Part Card
              </span>
              <p className="mt-1.5 truncate font-mono text-xs font-semibold text-primary">
                Part Number Search
              </p>
            </div>
          </div>

          <div className="flex flex-1 flex-col p-4">
            <p className="text-[10px] font-semibold tracking-[0.12em] text-accent-strong uppercase">
              Off-Catalog Sourcing Request
            </p>
            <h3 className="mt-1.5 font-mono text-base leading-snug font-bold break-all text-navy">
              {searchTerm}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Send this part number to our sourcing desk. We will confirm
              condition, documentation, availability, and lead time in a formal
              written quotation.
            </p>
            <div className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-1 rounded-xl border border-border/60 bg-surface/70 px-3 py-2.5 text-[11px]">
              <div>
                <span className="block text-[10px] font-medium tracking-wide text-muted uppercase">
                  Part Number
                </span>
                <span className="mt-0.5 block truncate font-mono font-medium text-ink">
                  {searchTerm}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-medium tracking-wide text-muted uppercase">
                  Quote Status
                </span>
                <span className="mt-0.5 block truncate font-medium text-ink">
                  Quotation required
                </span>
              </div>
            </div>

            <div className="mt-auto flex items-center gap-2 pt-4">
              <QuoteButton
                partNumber={searchTerm}
                productName={`RFQ for ${searchTerm}`}
                subject={`Spare Part RFQ — ${searchTerm}`}
                className="flex-1 rounded-lg bg-accent px-3 py-2.5 text-center text-xs font-bold text-navy-deep shadow-sm transition hover:bg-accent-hover hover:shadow-glow"
              >
                Request Quote
              </QuoteButton>
              <Link
                href={`/request-a-quote?partNumber=${encodeURIComponent(searchTerm)}&productName=${encodeURIComponent(searchTerm)}`}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-border bg-white px-3 py-2.5 text-xs font-semibold text-navy transition hover:border-primary/40 hover:bg-primary/[0.04] hover:text-primary"
              >
                RFQ Form
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
