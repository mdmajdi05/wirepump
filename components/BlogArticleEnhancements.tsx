"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Bookmark, Check, Link2, Printer } from "lucide-react";

interface SectionLink {
  id: string;
  label: string;
}

export function ReadingProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function handleScroll() {
      const el = document.documentElement;
      const scrollTop = window.scrollY || el.scrollTop;
      const scrollHeight = el.scrollHeight - el.clientHeight;
      if (scrollHeight <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (scrollTop / scrollHeight) * 100)));
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      className="fixed inset-x-0 top-0 z-50 h-1 bg-transparent"
      aria-hidden="true"
    >
      <div
        className="h-full bg-gradient-to-r from-sky-400 via-primary to-amber-500 transition-[width] duration-150"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

function subscribeSavedGuides(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("wp-saved-guides-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("wp-saved-guides-change", callback);
  };
}

function getSavedGuidesSnapshot(): string {
  try {
    return localStorage.getItem("wp_saved_guides") || "[]";
  } catch {
    return "[]";
  }
}

export function BlogActionBar({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false);
  const rawSaved = useSyncExternalStore(
    subscribeSavedGuides,
    getSavedGuidesSnapshot,
    () => "[]"
  );

  let saved = false;
  try {
    saved = (JSON.parse(rawSaved) as string[]).includes(slug);
  } catch {
    saved = false;
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  function handleBookmark() {
    try {
      const stored = JSON.parse(getSavedGuidesSnapshot()) as string[];
      const next = stored.includes(slug)
        ? stored.filter((item) => item !== slug)
        : [...stored, slug];
      localStorage.setItem("wp_saved_guides", JSON.stringify(next));
      window.dispatchEvent(new Event("wp-saved-guides-change"));
    } catch {
      // ignore storage errors
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy shadow-sm transition hover:border-primary/40 hover:text-primary"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" />
            Copied!
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5" />
            Copy Link
          </>
        )}
      </button>
      <button
        type="button"
        onClick={handleBookmark}
        aria-pressed={saved}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-sm transition ${
          saved
            ? "border-amber-300 bg-amber-50 text-amber-700"
            : "border-slate-200 bg-white text-navy hover:border-amber-300 hover:text-amber-700"
        }`}
      >
        <Bookmark className={`h-3.5 w-3.5 ${saved ? "fill-amber-500 text-amber-500" : ""}`} />
        {saved ? "Saved" : "Save Guide"}
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy shadow-sm transition hover:border-primary/40 hover:text-primary"
      >
        <Printer className="h-3.5 w-3.5" />
        Print / PDF
      </button>
    </div>
  );
}

export function StickyToc({ sections }: { sections: SectionLink[] }) {
  const [activeId, setActiveId] = useState(sections[0]?.id || "");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0.1 }
    );

    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [sections]);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft">
      <p className="text-[11px] font-bold tracking-[0.16em] text-accent-strong uppercase">
        On This Page
      </p>
      <ol className="mt-3 space-y-1.5">
        {sections.map((section, idx) => {
          const isActive = activeId === section.id;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className={`flex items-start gap-2 rounded-lg px-2.5 py-1.5 text-xs transition ${
                  isActive
                    ? "bg-sky-50 font-bold text-primary"
                    : "text-slate-600 hover:bg-slate-50 hover:text-navy"
                }`}
              >
                <span
                  className={`font-mono text-[10px] font-bold ${
                    isActive ? "text-amber-600" : "text-slate-400"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="leading-snug">{section.label}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
