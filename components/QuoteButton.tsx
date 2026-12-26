"use client";

import { useDispatch } from "react-redux";
import { openQuoteModal, type QuoteContextPayload } from "@/lib/store";

interface QuoteButtonProps extends QuoteContextPayload {
  children: React.ReactNode;
  className?: string;
}

export default function QuoteButton({
  subject,
  partNumber,
  productName,
  children,
  className = "inline-flex items-center justify-center gap-1.5 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-navy-deep shadow-sm transition hover:bg-accent-hover",
}: QuoteButtonProps) {
  const dispatch = useDispatch();

  return (
    <button
      type="button"
      onClick={() =>
        dispatch(openQuoteModal({ subject, partNumber, productName }))
      }
      className={className}
    >
      {children}
    </button>
  );
}
