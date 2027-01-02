"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { ArrowRight, CheckCircle2, Mail, Search } from "lucide-react";
import { openQuoteModal } from "@/lib/store";

interface HotspotFamily {
  id: string;
  label: string;
  shortLabel: string;
  query: string;
  x: string;
  y: string;
  docs: string;
  note: string;
}

const HOTSPOT_FAMILIES: HotspotFamily[] = [
  {
    id: "turbines",
    label: "Turbine Rotors & Vanes",
    shortLabel: "Turbine Rotors",
    query: "turbine",
    x: "16%",
    y: "34%",
    docs: "Condition & release paperwork confirmed in writing",
    note: "Hot-section blades, stator segments, compressor rotors",
  },
  {
    id: "manifolds",
    label: "Hydraulic Manifolds & Fittings",
    shortLabel: "Manifolds",
    query: "hydraulic",
    x: "34%",
    y: "66%",
    docs: "Material traceability & pressure test specs",
    note: "Multi-port blocks, AN/MS fittings, fluid distribution",
  },
  {
    id: "valves",
    label: "Control Valves & Actuators",
    shortLabel: "Valves",
    query: "valve",
    x: "68%",
    y: "42%",
    docs: "Part number & dash-revision verification",
    note: "Flow control, bleed air, solenoid & servo assemblies",
  },
  {
    id: "bearings",
    label: "Precision Bearings & Hardware",
    shortLabel: "Bearings",
    query: "bearing",
    x: "59%",
    y: "74%",
    docs: "CoC / OEM manufacturer reference check",
    note: "High-speed aerospace bearings, seals & fasteners",
  },
];

export default function HeroInteractiveShowcase() {
  const dispatch = useDispatch();
  const [activeId, setActiveId] = useState<string>(HOTSPOT_FAMILIES[0].id);

  const active =
    HOTSPOT_FAMILIES.find((item) => item.id === activeId) ?? HOTSPOT_FAMILIES[0];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_24px_60px_-24px_rgba(15,23,42,0.22)]">
      {/* Interactive Photo Canvas with Clickable Component Hotspots */}
      <div className="group relative aspect-[16/10] w-full overflow-hidden bg-[#dbe4f0]">
        <Image
          src="/images/hero-fullsize.jpg"
          alt="Precision aerospace gas turbine rotors, stator vanes, hydraulic manifolds, control valves, and bearings"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />

        {/* Subtle bottom edge contrast strip for floating pill */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/35 to-transparent"
        />

        {/* Clickable Hotspot Pins */}
        {HOTSPOT_FAMILIES.map((item) => {
          const isSelected = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              style={{ left: item.x, top: item.y }}
              aria-label={`Inspect ${item.label}`}
              aria-pressed={isSelected}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                isSelected ? "z-20 scale-110" : "z-10 hover:scale-110"
              }`}
            >
              <span
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-md backdrop-blur-md transition-colors ${
                  isSelected
                    ? "border-primary bg-primary text-white"
                    : "border-white/90 bg-white/90 text-slate-900 hover:border-primary/50 hover:bg-white"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isSelected ? "bg-white" : "bg-primary"
                  }`}
                />
                <span className="hidden sm:inline">{item.shortLabel}</span>
              </span>
            </button>
          );
        })}

        {/* Bottom-left live label */}
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-slate-950/75 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Click any component to inspect
        </div>
      </div>

      {/* Family Selector Tabs */}
      <div className="grid grid-cols-2 gap-1.5 border-b border-slate-200 bg-slate-50/90 p-2 sm:grid-cols-4">
        {HOTSPOT_FAMILIES.map((item) => {
          const isSelected = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              className={`rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition-all ${
                isSelected
                  ? "bg-white text-primary shadow-xs ring-1 ring-slate-200"
                  : "text-slate-600 hover:bg-white/70 hover:text-slate-900"
              }`}
            >
              <span className="block truncate">{item.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Component Quick Actions */}
      <div className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="min-w-0">
          <p className="font-display text-sm font-bold text-slate-950">
            {active.label}
          </p>
          <p className="mt-0.5 text-xs text-slate-600">{active.note}</p>
          <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-primary">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>{active.docs}</span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={`/products?q=${encodeURIComponent(active.query)}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 transition-colors hover:border-primary/40 hover:text-primary sm:flex-initial"
          >
            <Search className="h-3.5 w-3.5" />
            Browse
          </Link>
          <button
            type="button"
            onClick={() =>
              dispatch(
                openQuoteModal({
                  productName: active.label,
                  subject: `RFQ — ${active.label}`,
                })
              )
            }
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-primary-hover sm:flex-initial"
          >
            <Mail className="h-3.5 w-3.5" />
            Quote
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
