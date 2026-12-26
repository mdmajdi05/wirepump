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

function RobotMascot({
  className = "h-10 w-10",
  animated = true,
  floating = true,
  interactive = true,
}: {
  className?: string;
  animated?: boolean;
  floating?: boolean;
  interactive?: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPupilDilated, setIsPupilDilated] = useState(false);

  const baseClass = "robot-mascot";
  const animationClasses = [
    floating && "robot-float",
    animated && "robot-bob",
  ]
    .filter(Boolean)
    .join(" ");
  const interactiveClasses = interactive && "robot-interactive";
  const classes = [
    baseClass,
    animationClasses,
    interactiveClasses,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <svg
      viewBox="0 0 64 64"
      className={classes}
      aria-hidden="true"
      fill="none"
    >
      {/* Antenna with interactive glow */}
      <g
        className={animated ? "robot-antenna" : undefined}
        onMouseOver={() => setIsHovered(true)}
        onMouseOut={() => setIsHovered(false)}
      >
        <line
          x1="32"
          y1="15"
          x2="32"
          y2="7.5"
          stroke="#f7941d"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="32" cy="6" r="4" fill="#f7941d" />
        <circle cx="32" cy="6" r="1.5" fill="#fff7ed" />
        {interactive && isHovered && (
          <circle
            cx="32"
            cy="3"
            r="8"
            fill="rgba(247, 148, 29, 0.15)"
            className="robot-antenna-glow"
          />
        )}
      </g>
      {/* Expressive ear pods */}
      <g className="robot-ears">
        <rect x="4" y="27" width="8" height="16" rx="4" fill="#0b2239" />
        <rect x="52" y="27" width="8" height="16" rx="4" fill="#0b2239" />
        <circle cx="8" cy="35" r="2" fill="#f7941d" />
        <circle cx="56" cy="35" r="2" fill="#f7941d" />
      </g>
      {/* Animated head shell with gradient */}
      <rect x="10" y="14" width="44" height="39" rx="15" fill="#165ca8" />
      <path
        d="M16.5 21.5c4-4.5 9-6.5 15.5-6.5s11.5 2 15.5 6.5"
        stroke="#ffffff"
        strokeOpacity="0.3"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Face screen with subtle pulse */}
      <rect x="16" y="23" width="32" height="21" rx="9" fill="#061628" />
      <rect
        x="16"
        y="23"
        width="32"
        height="21"
        rx="9"
        stroke="#38bdf8"
        strokeOpacity={interactive ? (isHovered ? "0.6" : "0.4") : "0.4"}
        strokeWidth={interactive ? (isHovered ? "1.5" : "1") : "1"}
      />
      {/* Interactive eyes - blink and dilate */}
      <g
        className={animated ? "robot-eyes" : undefined}
        onMouseOver={() => setIsPupilDilated(true)}
        onMouseOut={() => setIsPupilDilated(false)}
      >
        <rect x="22" y="29.5" width="6" height="7" rx="3" fill="#7dd3fc" />
        <rect x="36" y="29.5" width="6" height="7" rx="3" fill="#7dd3fc" />
        <rect x="23.5" y="31" width="2" height="2" rx="1" fill="#ffffff" />
        <rect x="37.5" y="31" width="2" height="2" rx="1" fill="#ffffff" />
      </g>
      {/* Expressive smile with cheek animation */}
      <path
        d="M27 39.6c1.6 1.4 3.3 2.1 5 2.1s3.4-.7 5-2.1"
        stroke="#f7941d"
        strokeWidth={interactive ? (isHovered ? "2.5" : "2.2") : "2.2"}
        strokeLinecap="round"
      />
      <circle cx="20.5" cy="38.5" r={interactive ? "1.5" : "1.2"} fill="#f7941d" />
      <circle cx="43.5" cy="38.5" r={interactive ? "1.5" : "1.2"} fill="#f7941d" />
      {/* Animated neck with pulse */}
      <rect x="25" y="53" width="14" height="5" rx="2.5" fill="#0b2239" />
      <rect x="29" y="55" width="6" height="1.5" rx="0.75" fill="#f7941d" />
      {/* Cheek reaction circles */}
      {interactive && isHovered && (
        <>
          <circle
            cx="18"
            cy="38"
            r="3"
            fill="rgba(56, 190, 248, 0.3)"
            className="robot-cheek-glow"
          />
          <circle
            cx="50"
            cy="38"
            r="3"
            fill="rgba(56, 190, 248, 0.3)"
            className="robot-cheek-glow"
          />
        </>
      )}
    </svg>
  );
}

function generateReply(input: string): {
  text: string;
  links: Array<{ label: string; href: string }>;
} {
  const q = input.toLowerCase();

  if (q.includes("quote") || q.includes("rfq") || q.includes("price") || q.includes("pricing")) {
    return {
      text: `WirePump operates strictly on a B2B quotation basis. Email ${SITE_CONFIG.email} or use our RFQ form for availability, condition, documentation, and pricing. For general, non-RFQ questions, ${SITE_CONFIG.contactEmail} reaches our team directly.`,
      links: [
        { label: "Open RFQ Form", href: "/request-a-quote" },
        { label: "Contact Sales", href: "/contact" },
      ],
    };
  }
  if (q.includes("aog") || q.includes("urgent") || q.includes("emergency") || q.includes("outage")) {
    return {
      text: `For urgent AOG or forced-outage inquiries, email ${SITE_CONFIG.email} with "AOG" in the subject line and call our Houston desk directly at ${SITE_CONFIG.phone}. Include the part number, equipment model, quantity, and delivery airport or plant.`,
      links: [
        { label: "Contact Page", href: "/contact" },
        { label: "RFQ Form", href: "/request-a-quote" },
      ],
    };
  }
  if (
    q.includes("address") ||
    q.includes("location") ||
    q.includes("houston") ||
    q.includes("phone") ||
    q.includes("email") ||
    q.includes("contact") ||
    q.includes("hours") ||
    q.includes("human") ||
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
    q.includes("document") ||
    q.includes("certificate") ||
    q.includes("cert") ||
    q.includes("quality") ||
    q.includes("condition") ||
    q.includes("traceab")
  ) {
    return {
      text: "Buyers can request factory new, new surplus, overhauled, repaired, or serviceable condition. Common paperwork requests include a Certificate of Conformance, authorized release certificates where applicable, overhaul or test reports, and traceability records — exact availability is confirmed in writing on each quote.",
      links: [
        { label: "Quality & Compliance", href: "/quality-compliance" },
        { label: "Request a Quote", href: "/request-a-quote" },
      ],
    };
  }
  if (q.includes("ship") || q.includes("export") || q.includes("delivery") || q.includes("freight") || q.includes("international")) {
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
    /\bge\b/.test(q) ||
    [
      "siemens",
      "rolls",
      "bently",
      "pratt",
      "solar turbines",
      "honeywell",
      "parker",
      "alstom",
      "ametek",
      "woodward",
      "amphenol",
      "kapco",
      "sullins",
      "flender",
      "atlas copco",
      "swagelok",
      "allen-bradley",
      "chint",
      "baldor",
    ].some((token) => q.includes(token))
  ) {
    return {
      text: "WirePump references a broad directory of OEM brands organized into brand groups, including GE, Pratt & Whitney, Siemens, Honeywell, AMETEK, Bently Nevada, ABB, Woodward, Allen-Bradley, Swagelok, Metso, and Flender. Brand names are used strictly for part identification.",
      links: [{ label: "View Brands Directory", href: "/brands" }],
    };
  }
  if (
    q.includes("part") ||
    q.includes("pump") ||
    q.includes("turbine") ||
    q.includes("valve") ||
    q.includes("bearing") ||
    q.includes("sensor") ||
    q.includes("avionics") ||
    q.includes("categor") ||
    q.includes("catalog")
  ) {
    return {
      text: "You can browse sourcing categories and OEM brand references, or filter the catalog directly by part number, NSN, CAGE code, category, and manufacturer. Every listing is quotation-based — no fixed online prices.",
      links: [
        { label: "All Categories", href: "/categories" },
        { label: "Search Products", href: `/products?q=${encodeURIComponent(input.trim())}` },
      ],
    };
  }
  if (q.includes("about") || q.includes("company") || q.includes("who")) {
    return {
      text: "WirePump is an independent, quotation-based B2B sourcing partner in Houston, Texas serving aviation MRO, power generation, oil & gas, marine & offshore, helicopter & rotorcraft, business aviation, defense supply, and industrial mechanical drive teams across energy, aviation, marine, and industrial sectors.",
      links: [
        { label: "About WirePump", href: "/about" },
        { label: "Industries We Serve", href: "/industries" },
      ],
    };
  }
  if (q.startsWith("hi") || q.startsWith("hello") || q.includes("help")) {
    return {
      text: "Hello! I can help with part searches, categories, brand references, condition and documentation options, shipping questions, or routing you to our sales desk.",
      links: [
        { label: "Browse Categories", href: "/categories" },
        { label: "Request a Quote", href: "/request-a-quote" },
        { label: "Contact Us", href: "/contact" },
      ],
    };
  }
  return {
    text: `I can help guide you to the right category, brand filter, or quotation form. For specific part availability, reach our sales desk at ${SITE_CONFIG.email}; for general questions, email ${SITE_CONFIG.contactEmail} or call ${SITE_CONFIG.phone}.`,
    links: [
      { label: "Search Catalog", href: "/products" },
      { label: "Categories", href: "/categories" },
      { label: "Contact Us", href: "/contact" },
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
  const replyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messageSeq = useRef(0);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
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

    messageSeq.current += 1;
    const userMsgId = `u-${messageSeq.current}`;
    const botMsgId = `b-${messageSeq.current}`;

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
    messageSeq.current = 0;
    dispatch(resetChatMessages());
    // Visible feedback: spin briefly, then close + reopen the panel so the
    // reset is unmistakable even when the conversation was already empty.
    setRefreshing(true);
    if (refreshTimer.current) clearTimeout(refreshTimer.current);
    refreshTimer.current = setTimeout(() => {
      setRefreshing(false);
      dispatch(setChatbotOpen(false));
      setTimeout(() => dispatch(setChatbotOpen(true)), 200);
    }, 450);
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
    <div className="fixed right-3 bottom-3 z-40 flex flex-col items-end gap-2.5 sm:right-5 sm:bottom-5">
      {open ? (
        <div
          id="wirepump-chatbot-panel"
          role="dialog"
          aria-label="WirePump Chatbot"
          className="pop-in flex h-[540px] max-h-[calc(100dvh-6.5rem)] w-[min(390px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-[1.75rem] border border-white/60 bg-white shadow-[0_38px_90px_-24px_rgba(6,22,40,0.68)]"
        >
          <div className="h-1 w-full bg-gradient-to-r from-accent via-amber-300 to-primary" />
          {/* Robot Header */}
          <div className="relative flex items-center justify-between overflow-hidden bg-gradient-to-br from-navy-deep via-navy to-primary px-4 py-3.5 text-white">
            <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-35" />
            <div className="pointer-events-none absolute -top-16 right-10 h-36 w-36 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -top-8 right-20 h-24 w-24 rounded-full border border-accent/20" />
            <div className="pointer-events-none absolute -bottom-10 -left-8 h-28 w-28 rounded-full bg-accent/15 blur-2xl" />
            <div className="relative flex items-center gap-3">
              <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-inner backdrop-blur">
                <RobotMascot className="h-10 w-10 robot-bob robot-float robot-interactive" />
                <span className="absolute -right-1 -bottom-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-navy bg-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                </span>
              </span>
              <div>
                <p className="flex items-center gap-2 text-sm leading-tight font-bold tracking-tight">
                  WireBot
                  <span className="rounded-full border border-accent/25 bg-accent/15 px-2 py-0.5 text-[8px] font-bold tracking-[0.14em] text-accent uppercase">
                    Assistant
                  </span>
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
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
                className="relative inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/15 px-2.5 py-1.5 text-[11px] font-bold text-accent backdrop-blur transition hover:border-accent hover:bg-accent hover:text-navy-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-80"
              >
                <RotateCcw
                  className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                {refreshing ? "Refreshing…" : "Refresh"}
              </button>
              <button
                type="button"
                onClick={() => dispatch(toggleChatbot())}
                className="relative rounded-full border border-white/15 bg-white/10 p-1.5 text-slate-200 transition hover:rotate-90 hover:bg-white/20 hover:text-white"
                aria-label="Close Chatbot"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="scrollbar-slim flex-1 space-y-3 overflow-y-auto bg-[linear-gradient(180deg,#f7fafd_0%,#eef4fa_100%)] p-3.5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-end gap-2 ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.sender === "bot" && (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-white p-0.5 shadow-soft">
                    <RobotMascot className="h-6 w-6 robot-float-slow robot-interactive" animated={true} />
                  </span>
                )}
                <div
                  className={`max-w-[84%] px-3.5 py-2.5 text-xs leading-relaxed shadow-soft ${
                    msg.sender === "user"
                      ? "rounded-2xl rounded-br-md bg-gradient-to-br from-primary to-navy text-white"
                      : "rounded-2xl rounded-bl-md border border-border/70 bg-white text-ink"
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.links && msg.links.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {msg.links.map((lnk) => {
                        const external = isExternalHref(lnk.href);
                        const linkClass =
                          "inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/[0.06] px-2.5 py-1 text-[11px] font-semibold text-primary transition hover:border-primary hover:bg-primary hover:text-white";
                        return external ? (
                          <a key={lnk.href} href={lnk.href} className={linkClass}>
                            {lnk.label}
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        ) : (
                          <Link
                            key={lnk.href}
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
              <div className="flex items-end gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-white p-0.5 shadow-soft">
                  <RobotMascot className="h-6 w-6 robot-float-slow robot-interactive" animated={true} />
                </span>
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-border/70 bg-white px-3.5 py-3 shadow-soft">
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-primary" />
                  <span
                    className="typing-dot h-1.5 w-1.5 rounded-full bg-primary"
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
          <div className="scrollbar-slim flex gap-1.5 overflow-x-auto border-t border-border/70 bg-white px-3 py-2.5">
            {QUICK_PROMPTS.map((item) => (
              <button
                key={item.label}
                type="button"
                disabled={typing}
                onClick={() => sendMessage(item.prompt)}
                className="shrink-0 rounded-full border border-primary/15 bg-surface px-2.5 py-1 text-[11px] font-semibold text-primary transition hover:border-primary/40 hover:bg-primary hover:text-white disabled:opacity-50"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Quick action bar */}
          <div className="flex items-center justify-between gap-2 border-t border-border/70 bg-white px-3.5 py-2">
            <button
              type="button"
              onClick={() => dispatch(openQuoteModal())}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent-strong transition hover:text-navy"
            >
              <Mail className="h-3 w-3" />
              {SITE_CONFIG.email}
            </button>
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary transition hover:text-primary-hover"
            >
              <Inbox className="h-3 w-3" />
              {SITE_CONFIG.contactEmail}
            </a>
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-border/70 bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask WireBot about a part, brand, or RFQ..."
              aria-label="Message the WirePump Chatbot"
              className="min-w-0 flex-1 rounded-xl border border-border bg-surface px-3 py-2.5 text-xs text-ink outline-none transition placeholder:text-muted/80 focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/10"
            />
            <button
              type="submit"
              disabled={typing || !input.trim()}
              aria-label="Send message"
              className="rounded-xl bg-gradient-to-br from-navy to-primary p-2.5 text-white shadow-sm transition hover:from-accent hover:to-accent-hover hover:text-navy-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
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

          {/* Floating Chatbot launcher */}
          <button
            type="button"
            onClick={openChat}
            aria-label="Open WirePump Chatbot"
            aria-expanded={open}
            aria-controls="wirepump-chatbot-panel"
            className="group relative flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-navy-deep via-navy to-primary py-2 pr-2.5 pl-2 text-left text-white shadow-[0_24px_56px_-18px_rgba(6,22,40,0.78)] ring-1 ring-white/15 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_28px_62px_-18px_rgba(22,92,168,0.75)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="pointer-events-none absolute inset-0 bg-grid-dark opacity-30" />
            <span className="pointer-events-none absolute -top-10 -right-6 h-24 w-24 rounded-full bg-accent/25 blur-2xl transition group-hover:bg-accent/40" />
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 backdrop-blur robot-glow">
              <RobotMascot className="h-8 w-8 robot-bob robot-float robot-interactive" />
              <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-navy-deep bg-emerald-400" />
              </span>
            </span>
            <span className="relative flex flex-col leading-tight">
              <span className="text-sm font-bold tracking-tight">Chatbot</span>
              <span className="mt-0.5 text-[10px] font-medium tracking-wide text-slate-300">
                Ask WireBot · Online
              </span>
            </span>
            <span className="relative ml-1 flex h-8 w-8 items-center justify-center rounded-xl bg-accent/15 text-accent ring-1 ring-accent/25 transition group-hover:bg-accent group-hover:text-navy-deep">
              <ArrowUpRight className="h-4 w-4 transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </button>
        </>
      )}
    </div>
  );
}
