"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowRight,
  ArrowUpRight,
  Headset,
  Inbox,
  Mail,
  Phone,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import {
  addChatMessage,
  openQuoteModal,
  resetChatMessages,
  setChatbotOpen,
  toggleChatbot,
  type RootState,
} from "@/lib/store";
import { SITE_CONFIG } from "@/lib/site-config";

function WireBotMark({
  className = "h-8 w-8",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      {/* Flat solid-navy geometric badge (unslop: no gradient tile) */}
      <rect width="40" height="40" rx="10" fill="#0b2239" />
      <path
        d="M11 15L15.5 26.5L20 16L24.5 26.5L29 15"
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="10.5" r="2" fill="#f7941d" />
    </svg>
  );
}

function generateReply(input: string): {
  text: string;
  links: Array<{ label: string; href: string }>;
} {
  const trimmed = input.trim();
  const q = trimmed.toLowerCase();

  // Direct NSN pattern detection (NNNN-NN-NNN-NNNN)
  if (/\b\d{4}-\d{2}-\d{3}-\d{4}\b/.test(trimmed)) {
    const nsn = trimmed.match(/\b\d{4}-\d{2}-\d{3}-\d{4}\b/)![0];
    return {
      text: `I recognized NSN ${nsn}. You can search our catalog for matching records or request a written B2B quote with availability, condition, and release paperwork.`,
      links: [
        { label: `Search NSN ${nsn}`, href: `/products?q=${encodeURIComponent(nsn)}` },
        { label: "Request a Quote", href: `/request-a-quote?partNumber=${encodeURIComponent(nsn)}` },
      ],
    };
  }

  // Direct part-number lookup (single code-like token with at least one digit)
  if (/^[a-z0-9][a-z0-9\-/_.]{2,}$/i.test(trimmed) && /\d/.test(trimmed)) {
    const pn = trimmed.toUpperCase();
    return {
      text: `Looking for part number ${pn}? Search the live catalog below, or submit an RFQ directly so our Houston desk can confirm availability, condition, documentation, and lead time in writing.`,
      links: [
        { label: `Search ${pn}`, href: `/products?q=${encodeURIComponent(pn)}` },
        { label: `Quote ${pn}`, href: `/request-a-quote?partNumber=${encodeURIComponent(pn)}` },
      ],
    };
  }

  if (/\b(quote|rfq|price|pricing|cost)\b/.test(q)) {
    return {
      text: `WirePump operates strictly on a B2B quotation basis. Email ${SITE_CONFIG.email} or use our RFQ form for availability, condition, documentation, and pricing. For general, non-RFQ questions, ${SITE_CONFIG.contactEmail} reaches our team directly.`,
      links: [
        { label: "Open RFQ Form", href: "/request-a-quote" },
        { label: "Contact Sales", href: "/contact" },
      ],
    };
  }
  if (/\b(aog|urgent|emergency|outage)\b/.test(q)) {
    return {
      text: `For urgent AOG or forced-outage inquiries, email ${SITE_CONFIG.email} with "AOG" in the subject line and call our Houston desk directly at ${SITE_CONFIG.phone}. Include the part number, equipment model, quantity, and delivery airport or plant.`,
      links: [
        { label: "Contact Page", href: "/contact" },
        { label: "RFQ Form", href: "/request-a-quote" },
      ],
    };
  }
  if (
    /\b(address|location|houston|phone|email|contact|hours|human|agent)\b/.test(q) ||
    q.includes("talk to")
  ) {
    return {
      text: `WirePump is located at ${SITE_CONFIG.address.full}. Phone: ${SITE_CONFIG.phone} (${SITE_CONFIG.hours}). Sales & RFQs: ${SITE_CONFIG.email}. General inquiries: ${SITE_CONFIG.contactEmail}.`,
      links: [
        { label: "Contact Details", href: "/contact" },
        { label: SITE_CONFIG.contactEmail, href: `mailto:${SITE_CONFIG.contactEmail}` },
      ],
    };
  }
  if (
    /\b(document|documentation|certificate|cert|coc|quality|condition|traceability|8130|easa)\b/.test(q)
  ) {
    return {
      text: "Buyers can request factory new, new surplus, overhauled, repaired, serviceable, or as-removed condition. Common paperwork requests include a Certificate of Conformance, authorized release certificates where applicable, overhaul or test reports, and traceability records — exact availability is confirmed in writing on each quote.",
      links: [
        { label: "Quality & Compliance", href: "/quality-compliance" },
        { label: "Request a Quote", href: "/request-a-quote" },
      ],
    };
  }
  if (/\b(ship|shipping|export|delivery|freight|international|incoterm)\b/.test(q)) {
    return {
      text: `WirePump coordinates domestic and international shipments from Houston, Texas. Export packing, documentation, Incoterms, and lead times are confirmed on each written quotation. For general shipping questions, email ${SITE_CONFIG.contactEmail}.`,
      links: [
        { label: "Quality & Compliance", href: "/quality-compliance" },
        { label: "Request a Quote", href: "/request-a-quote" },
      ],
    };
  }
  if (
    q.includes("brand") ||
    /\b(ge|abb|siemens|rolls|bently|pratt|honeywell|parker|alstom|ametek|woodward|amphenol|kapco|sullins|flender|swagelok|baldor|chint|metso|textron)\b/.test(q) ||
    q.includes("solar turbines") ||
    q.includes("atlas copco") ||
    q.includes("allen-bradley")
  ) {
    return {
      text: "WirePump references a broad directory of OEM brands including GE, Pratt & Whitney, Siemens, Honeywell, AMETEK, Bently Nevada, ABB, Woodward, Allen-Bradley, Swagelok, Metso, and Flender. Brand names are used strictly for part identification.",
      links: [
        { label: "View Brands Directory", href: "/brands" },
        { label: `Search "${trimmed}"`, href: `/products?q=${encodeURIComponent(trimmed)}` },
      ],
    };
  }
  if (
    /\b(part|pump|turbine|valve|bearing|sensor|avionics|catalog|category|categories|nsn|cage)\b/.test(q)
  ) {
    return {
      text: "You can browse sourcing categories and OEM brand references, or filter the catalog directly by part number, NSN, CAGE code, category, and manufacturer. Every listing is quotation-based — no fixed online prices.",
      links: [
        { label: "All Categories", href: "/categories" },
        { label: "Search Products", href: `/products?q=${encodeURIComponent(trimmed)}` },
      ],
    };
  }
  if (/\b(about|company|who are you|what is wirepump)\b/.test(q)) {
    return {
      text: "WirePump is an independent, quotation-based B2B sourcing partner in Houston, Texas serving aviation MRO, power generation, oil & gas, marine & offshore, helicopter & rotorcraft, business aviation, defense supply, and industrial mechanical drive teams.",
      links: [
        { label: "About WirePump", href: "/about" },
        { label: "Industries We Serve", href: "/industries" },
      ],
    };
  }
  if (/^(hi|hello|hey|help|good morning|good afternoon|good evening)\b/.test(q)) {
    return {
      text: "Hello! I can help with part-number or NSN searches, categories, brand references, condition and documentation options, shipping questions, or routing you to our Houston sales desk.",
      links: [
        { label: "Browse Categories", href: "/categories" },
        { label: "Request a Quote", href: "/request-a-quote" },
        { label: "Contact Us", href: "/contact" },
      ],
    };
  }
  return {
    text: `I can help guide you to the right category, brand filter, or quotation form. Try entering a part number or NSN, or reach our sales desk directly at ${SITE_CONFIG.email} / ${SITE_CONFIG.phone}.`,
    links: [
      { label: `Search "${trimmed.slice(0, 20)}"`, href: `/products?q=${encodeURIComponent(trimmed)}` },
      { label: "Categories", href: "/categories" },
      { label: "Request a Quote", href: "/request-a-quote" },
    ],
  };
}

const QUICK_PROMPTS = [
  { label: "Get a quote", prompt: "How do I request a quote?" },
  { label: "AOG support", prompt: "I have an urgent AOG request" },
  { label: "Documentation", prompt: "What documentation can I request?" },
  { label: "Shipping", prompt: "Do you ship internationally?" },
  { label: "Contact", prompt: "What are your contact details?" },
];

function isExternalHref(href: string) {
  return href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("http");
}

export default function ChatbotWidget() {
  const dispatch = useDispatch();
  const { open, messages } = useSelector((state: RootState) => state.chatbot);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
      inputRef.current?.focus();
    }
  }, [open, messages, typing]);

  useEffect(() => {
    return () => {
      if (replyTimer.current) clearTimeout(replyTimer.current);
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setContactOpen(false);
        if (open) dispatch(setChatbotOpen(false));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, dispatch]);

  function sendMessage(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed || typing) return;

    const userMsgId = `u-${messages.length + 1}`;
    const botMsgId = `b-${messages.length + 2}`;

    dispatch(
      addChatMessage({
        id: userMsgId,
        sender: "user",
        text: trimmed,
      })
    );
    setInput("");
    setTyping(true);

    const reply = generateReply(trimmed);
    if (replyTimer.current) clearTimeout(replyTimer.current);
    replyTimer.current = setTimeout(() => {
      dispatch(
        addChatMessage({
          id: botMsgId,
          sender: "bot",
          text: reply.text,
          links: reply.links,
        })
      );
      setTyping(false);
    }, 520);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  function handleRefresh() {
    if (refreshing) return;
    if (replyTimer.current) clearTimeout(replyTimer.current);
    setTyping(false);
    setInput("");
    dispatch(resetChatMessages());
    setRefreshing(true);
    if (refreshTimer.current) clearTimeout(refreshTimer.current);
    refreshTimer.current = setTimeout(() => {
      setRefreshing(false);
      inputRef.current?.focus();
    }, 350);
  }

  function openChat() {
    setContactOpen(false);
    dispatch(toggleChatbot());
  }

  function toggleContact() {
    if (open) dispatch(setChatbotOpen(false));
    setContactOpen((v) => !v);
  }

  return (
    <div
      className="fixed right-3 bottom-3 z-40 flex flex-col items-end gap-2.5 sm:right-5 sm:bottom-5"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      {open ? (
        <div
          id="wirepump-chatbot-panel"
          role="dialog"
          aria-label="WirePump Chatbot"
          className="pop-in flex h-[min(560px,calc(100dvh-5rem))] w-[min(400px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_64px_-24px_rgba(11,34,57,0.32)]"
        >
          {/* Top hairline brand bar */}
          <div className="h-1 w-full bg-gradient-to-r from-navy-deep via-primary to-accent" />
          {/* Designer Light-Slate Header */}
          <div className="relative flex items-center justify-between border-b border-slate-200/80 bg-gradient-to-r from-[#eef2f6] via-white to-[#f6f8fb] px-4 py-3.5 text-slate-900">
            <div className="relative flex items-center gap-3">
              <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-sm">
                <WireBotMark className="h-11 w-11" />
                <span className="absolute -right-0.5 -bottom-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-white bg-emerald-500" />
              </span>
              <div>
                <p className="flex items-center gap-2 font-display text-[15px] leading-tight font-bold tracking-tight text-navy-deep">
                  WireBot
                  <span className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[9px] font-bold tracking-[0.12em] text-primary uppercase">
                    Concierge
                  </span>
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Online · Sourcing &amp; RFQ Guide
                </p>
              </div>
            </div>
            <div className="relative flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                title="Refresh chat"
                aria-label="Refresh chat"
                aria-busy={refreshing}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 shadow-sm transition hover:border-primary/40 hover:text-primary disabled:cursor-wait disabled:opacity-70"
              >
                <RotateCcw
                  className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                {refreshing ? "Reset…" : "Reset"}
              </button>
              <button
                type="button"
                onClick={() => dispatch(toggleChatbot())}
                className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-500 shadow-sm transition hover:rotate-90 hover:border-slate-300 hover:text-navy-deep"
                aria-label="Close Chatbot"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="scrollbar-slim flex-1 space-y-3.5 overflow-y-auto bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-end gap-2.5 ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.sender === "bot" && (
                  <span className="shrink-0">
                    <WireBotMark className="h-7 w-7" />
                  </span>
                )}
                <div
                  className={`max-w-[82%] px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    msg.sender === "user"
                      ? "rounded-2xl rounded-br-sm bg-navy-deep text-white shadow-sm"
                      : "rounded-2xl rounded-bl-sm border border-slate-200/80 bg-white text-slate-700 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)]"
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.links && msg.links.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {msg.links.map((lnk) => {
                        const external = isExternalHref(lnk.href);
                        const linkClass =
                          "inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-primary transition hover:border-primary hover:bg-primary hover:text-white";
                        return external ? (
                          <a key={`${lnk.href}-${lnk.label}`} href={lnk.href} className={linkClass}>
                            {lnk.label}
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        ) : (
                          <Link
                            key={`${lnk.href}-${lnk.label}`}
                            href={lnk.href}
                            onClick={() => dispatch(toggleChatbot())}
                            className={linkClass}
                          >
                            {lnk.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex items-end gap-2.5">
                <span className="shrink-0">
                  <WireBotMark className="h-7 w-7" />
                </span>
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-slate-200/80 bg-white px-4 py-3 shadow-sm">
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-primary" />
                  <span
                    className="typing-dot h-1.5 w-1.5 rounded-full bg-sky-400"
                    style={{ animationDelay: "0.15s" }}
                  />
                  <span
                    className="typing-dot h-1.5 w-1.5 rounded-full bg-accent"
                    style={{ animationDelay: "0.3s" }}
                  />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick prompts */}
          <div className="scrollbar-slim flex gap-1.5 overflow-x-auto border-t border-slate-200/80 bg-white px-3.5 py-2.5">
            {QUICK_PROMPTS.map((item) => (
              <button
                key={item.label}
                type="button"
                disabled={typing}
                onClick={() => sendMessage(item.prompt)}
                className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-primary/40 hover:bg-sky-50 hover:text-primary disabled:opacity-50"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Quick contact bar */}
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-slate-100 bg-slate-50/80 px-3.5 py-2">
            <button
              type="button"
              onClick={() => dispatch(openQuoteModal())}
              className="inline-flex min-w-0 items-center gap-1.5 truncate text-[11px] font-semibold text-navy transition hover:text-primary"
            >
              <Mail className="h-3 w-3 shrink-0 text-accent" />
              <span className="truncate">{SITE_CONFIG.email}</span>
            </button>
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="inline-flex min-w-0 items-center gap-1 truncate text-[11px] font-medium text-slate-500 transition hover:text-primary"
            >
              <Inbox className="h-3 w-3 shrink-0" />
              <span className="truncate">{SITE_CONFIG.contactEmail}</span>
            </a>
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-200/80 bg-white p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask WireBot about a part, brand, or RFQ..."
              aria-label="Message the WirePump Chatbot"
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15 sm:py-2.5 sm:text-xs"
            />
            <button
              type="submit"
              disabled={typing || !input.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-navy-deep shadow-glow transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <>
          {/* Contact Us quick popover */}
          {contactOpen && (
            <div
              id="wirepump-contact-menu"
              role="dialog"
              aria-label="Contact WirePump"
              className="pop-in relative w-[min(336px,calc(100vw-1.5rem))] overflow-hidden rounded-[1.75rem] border border-border/80 bg-white text-ink shadow-[0_34px_80px_-24px_rgba(6,22,40,0.68)]"
            >
              <div className="relative overflow-hidden bg-gradient-to-br from-navy-deep via-navy to-primary px-4 pt-4 pb-5 text-white">
                <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-35" />
                <div className="pointer-events-none absolute -top-14 -right-8 h-32 w-32 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-24 rounded-full bg-accent/20 blur-2xl" />
                <div className="relative flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[9px] font-bold tracking-[0.18em] text-accent uppercase">
                      Direct Lines
                    </p>
                    <h2 className="mt-1 text-base font-bold">
                      Contact WirePump
                    </h2>
                    <p className="mt-0.5 text-[11px] text-slate-300">
                      Houston, TX · Mon–Fri, 8 AM–6 PM CST
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setContactOpen(false)}
                    aria-label="Close contact options"
                    className="rounded-full border border-white/15 bg-white/10 p-1.5 text-slate-200 transition hover:rotate-90 hover:bg-white/20 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="h-1 w-full bg-gradient-to-r from-accent via-amber-300 to-primary" />

              <div className="relative p-3.5">
                <div className="space-y-2">
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-surface/60 p-2.5 transition hover:border-accent/60 hover:bg-white hover:shadow-soft"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-hover text-navy-deep shadow-sm">
                      <Mail className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[9px] font-bold tracking-[0.14em] text-muted uppercase">
                        Sales &amp; RFQs
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-xs font-semibold text-navy">
                        {SITE_CONFIG.email}
                      </span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                  </a>

                  <a
                    href={`mailto:${SITE_CONFIG.contactEmail}`}
                    className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-surface/60 p-2.5 transition hover:border-accent/60 hover:bg-white hover:shadow-soft"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy text-accent shadow-sm">
                      <Inbox className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[9px] font-bold tracking-[0.14em] text-muted uppercase">
                        General Inquiries
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-xs font-semibold text-navy">
                        {SITE_CONFIG.contactEmail}
                      </span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                  </a>

                  <a
                    href={SITE_CONFIG.phoneHref}
                    className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-surface/60 p-2.5 transition hover:border-accent/60 hover:bg-white hover:shadow-soft"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy text-accent shadow-sm">
                      <Phone className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[9px] font-bold tracking-[0.14em] text-muted uppercase">
                        Sales Desk
                      </span>
                      <span className="mt-0.5 block font-mono text-xs font-semibold text-navy">
                        {SITE_CONFIG.phone}
                      </span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                  </a>
                </div>

                <Link
                  href="/contact"
                  onClick={() => setContactOpen(false)}
                  className="group mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-navy-deep via-navy to-primary px-4 py-2.5 text-xs font-bold text-white shadow-soft transition hover:from-accent hover:via-accent hover:to-accent-hover hover:text-navy-deep"
                >
                  Open Contact Page
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <p className="mt-2.5 text-center text-[10px] text-muted">
                  Urgent AOG? Add &ldquo;AOG&rdquo; to your email subject line.
                </p>
              </div>
            </div>
          )}

          {/* Floating Contact Us button (above Chatbot launcher) */}
          <button
            type="button"
            onClick={toggleContact}
            aria-expanded={contactOpen}
            aria-haspopup="dialog"
            aria-controls="wirepump-contact-menu"
            aria-label="Contact Us — open direct contact options"
            className="group relative inline-flex items-center gap-2.5 rounded-2xl border border-white/70 bg-white/95 py-2 pr-3.5 pl-2 text-navy shadow-[0_18px_44px_-18px_rgba(6,22,40,0.6)] backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-accent/70 hover:shadow-[0_22px_50px_-16px_rgba(247,148,29,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-hover text-navy-deep shadow-sm">
              <Headset className="h-4 w-4" />
              <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
            </span>
            <span className="flex flex-col text-left leading-none">
              <span className="text-[13px] font-bold tracking-tight">
                Contact Us
              </span>
              <span className="mt-1 text-[9px] font-bold tracking-[0.14em] text-accent-strong uppercase">
                Sales Desk
              </span>
            </span>
            <ArrowUpRight className="h-4 w-4 text-muted transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
          </button>

          {/* Floating Designer Chatbot launcher (unslop: quiet chrome, no ping) */}
          <button
            type="button"
            onClick={openChat}
            aria-label="Open WirePump Chatbot"
            aria-expanded={open}
            aria-controls="wirepump-chatbot-panel"
            className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-2 text-left text-navy-deep shadow-[0_1px_2px_rgba(15,23,42,0.05),0_12px_28px_-16px_rgba(15,23,42,0.2)] transition-colors hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center">
              <WireBotMark className="h-9 w-9" />
              <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-600" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-display text-sm font-medium text-navy-deep">
                WireBot
              </span>
              <span className="mt-0.5 text-xs text-slate-500">
                RFQ concierge
              </span>
            </span>
            <span className="ml-1 flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-navy-deep transition-colors group-hover:bg-accent-hover">
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
            </span>
          </button>
        </>
      )}
    </div>
  );
}
