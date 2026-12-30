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

      <div className="space-y-2.5">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          const panelId = `faq-panel-${idx}`;
          const triggerId = `faq-trigger-${idx}`;
          return (
            <div
              key={item.question}
              className={`overflow-hidden rounded-xl border bg-white transition-colors ${
                isOpen
                  ? "border-slate-300"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <button
                id={triggerId}
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary sm:px-6"
              >
                <span className="text-sm font-medium text-navy-deep sm:text-[15px]">
                  {item.question}
                </span>
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                    isOpen
                      ? "rotate-180 border-navy-deep bg-navy-deep text-white"
                      : "border-slate-200 bg-[#f6f7f9] text-slate-600"
                  }`}
                >
                  <ChevronDown className="h-4 w-4" strokeWidth={1.75} />
                </span>
              </button>
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className={`grid transition-[grid-template-rows,opacity] duration-200 ${
                  isOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="border-t border-slate-200 bg-[#f8f9fb] px-5 py-4 text-sm leading-relaxed text-slate-700 sm:px-6">
                    {item.answer}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
