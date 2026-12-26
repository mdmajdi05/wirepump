"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/lib/site-config";
import { buildFaqSchema } from "@/lib/seo";

interface FaqAccordionProps {
  items: FaqItem[];
  heading?: string;
  subheading?: string;
  includeSchema?: boolean;
}

export default function FaqAccordion({
  items,
  heading = "Frequently Asked Questions",
  subheading,
  includeSchema = true,
}: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-16">
      {includeSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildFaqSchema(items)),
          }}
        />
      )}
      <div className="mb-8 max-w-2xl">
        <p className="eyebrow text-accent-strong">Support &amp; Answers</p>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          {heading}
        </h2>
        {subheading && (
          <p className="mt-2.5 text-sm leading-relaxed text-muted">{subheading}</p>
        )}
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.question}
              className={`overflow-hidden rounded-xl border bg-white transition duration-200 ${
                isOpen
                  ? "border-primary/30 shadow-card"
                  : "border-border/80 shadow-soft hover:border-primary/25"
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-surface/60 sm:px-6 sm:py-[18px]"
              >
                <span className="text-sm font-semibold text-navy sm:text-[15px]">
                  {item.question}
                </span>
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition duration-200 ${
                    isOpen
                      ? "rotate-180 bg-primary text-white"
                      : "bg-surface text-primary"
                  }`}
                >
                  <ChevronDown className="h-4 w-4" />
                </span>
              </button>
              {isOpen && (
                <div className="border-t border-border/60 bg-surface/50 px-5 py-4 text-sm leading-relaxed text-ink sm:px-6">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
