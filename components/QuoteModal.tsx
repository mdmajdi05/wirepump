"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { Check, Copy, ExternalLink, FileText, Inbox, Mail, X } from "lucide-react";
import { closeQuoteModal, type RootState } from "@/lib/store";
import { SITE_CONFIG } from "@/lib/site-config";

export default function QuoteModal() {
  const dispatch = useDispatch();
  const { open, subject, partNumber, productName } = useSelector(
    (state: RootState) => state.quoteModal
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dispatch(closeQuoteModal());
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, dispatch]);

  if (!open) return null;

  const email = SITE_CONFIG.email;
  const bodyText = `Hello WirePump Sales Team,\n\nI would like to request a quotation for:\n${
    partNumber ? `- Part Number: ${partNumber}\n` : ""
  }${productName ? `- Product: ${productName}\n` : ""}- Required Quantity: \n- Documentation Required: \n- Delivery Country / City: \n\nThank you.`;

  const encTo = encodeURIComponent(email);
  const encSub = encodeURIComponent(subject);
  const encBody = encodeURIComponent(bodyText);

  const mailOptions = [
    {
      label: "Gmail",
      sub: "Web / App",
      href: `https://mail.google.com/mail/?view=cm&fs=1&to=${encTo}&su=${encSub}&body=${encBody}`,
      external: true,
    },
    {
      label: "Outlook",
      sub: "Web / App",
      href: `https://outlook.live.com/mail/0/deeplink/compose?to=${encTo}&subject=${encSub}&body=${encBody}`,
      external: true,
    },
    {
      label: "Yahoo Mail",
      sub: "Web / App",
      href: `https://compose.mail.yahoo.com/?to=${encTo}&subject=${encSub}&body=${encBody}`,
      external: true,
    },
    {
      label: "Default Mail App",
      sub: "System Client",
      href: `mailto:${email}?subject=${encSub}&body=${encBody}`,
      external: false,
    },
  ];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const input = document.createElement("input");
      input.value = email;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-deep/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
      onClick={() => dispatch(closeQuoteModal())}
    >
      <div
        className="w-full max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-br from-navy-deep via-navy to-primary px-5 py-4 text-white">
          <div className="pointer-events-none absolute -top-16 -right-10 h-36 w-36 rounded-full border border-white/10" />
          <div className="relative flex items-start justify-between">
            <div className="pr-3">
              <h2
                id="quote-modal-title"
                className="text-base font-bold tracking-tight"
              >
                Request a Quote
              </h2>
              {partNumber ? (
                <p className="mt-1 font-mono text-xs text-accent">{partNumber}</p>
              ) : (
                <p className="mt-1 text-xs text-slate-300">
                  Direct B2B Sales Desk
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dispatch(closeQuoteModal())}
              className="rounded-lg bg-white/10 p-1.5 text-slate-200 transition hover:bg-white/20 hover:text-white"
              aria-label="Close quote popup"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-3 p-4">
          {/* Copy Email Row */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-primary" />
              <span className="truncate font-mono text-xs font-medium text-ink">
                {email}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-white px-2.5 py-1.5 text-xs font-semibold text-navy shadow-sm transition hover:border-primary/40 hover:text-primary"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>

          {/* Mail app launchers */}
          <div className="grid grid-cols-2 gap-2">
            {mailOptions.map((opt) => (
              <a
                key={opt.label}
                href={opt.href}
                target={opt.external ? "_blank" : undefined}
                rel={opt.external ? "noopener noreferrer" : undefined}
                className="group flex flex-col justify-between rounded-xl border border-border bg-white px-3 py-3 transition hover:-translate-y-0.5 hover:border-primary/40 hover:bg-surface hover:shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-navy group-hover:text-primary">
                    {opt.label}
                  </span>
                  <ExternalLink className="h-3 w-3 text-muted transition group-hover:text-primary" />
                </div>
                <span className="mt-1 text-[11px] text-muted">{opt.sub}</span>
              </a>
            ))}
          </div>

          {/* Structured Form Link */}
          <div className="border-t border-border pt-3">
            <Link
              href={
                partNumber
                  ? `/request-a-quote?partNumber=${encodeURIComponent(partNumber)}${
                      productName
                        ? `&productName=${encodeURIComponent(productName)}`
                        : ""
                    }`
                  : "/request-a-quote"
              }
              onClick={() => dispatch(closeQuoteModal())}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-accent px-3 py-2.5 text-xs font-bold text-navy-deep shadow-glow transition hover:bg-accent-hover"
            >
              <FileText className="h-3.5 w-3.5" />
              Open Full RFQ Form
            </Link>
            <p className="flex items-center justify-center gap-1.5 pt-1 text-center text-[11px] text-muted">
              <Inbox className="h-3 w-3 text-accent" />
              General inquiries:{" "}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-semibold text-primary transition hover:text-accent"
              >
                {SITE_CONFIG.contactEmail}
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
