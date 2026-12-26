import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-[60vh] items-center justify-center bg-surface px-4 py-20">
      <div className="max-w-lg rounded-2xl border border-border/80 bg-white p-8 text-center shadow-card">
        <p className="font-mono text-sm font-bold text-accent">ERROR 404</p>
        <h1 className="mt-2 text-2xl font-bold text-navy sm:text-3xl">
          Page or Part Reference Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          The page you requested may have moved or the part slug may have
          changed. Search our catalog or return to the homepage.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-5 py-2.5 text-xs font-semibold text-white shadow-soft transition hover:bg-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return Home
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-5 py-2.5 text-xs font-semibold text-navy shadow-soft transition hover:border-primary/40 hover:text-primary"
          >
            <Search className="h-3.5 w-3.5" />
            Search Catalog
          </Link>
        </div>
      </div>
    </section>
  );
}
