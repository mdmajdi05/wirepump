"use client";

import { useState } from "react";
import { Mail, Send } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

interface InquiryFormProps {
  defaultInquiryType?:
    | "Request a Quote"
    | "Product Information"
    | "Bulk Order Inquiry"
    | "Availability Inquiry"
    | "Technical Specification"
    | "Contact Sales";
  defaultPartNumber?: string;
  defaultProductName?: string;
  compact?: boolean;
}

export default function InquiryForm({
  defaultInquiryType = "Request a Quote",
  defaultPartNumber = "",
  defaultProductName = "",
  compact = false,
}: InquiryFormProps) {
  const [form, setForm] = useState({
    fullName: "",
    companyName: "",
    email: "",
    phone: "",
    country: "",
    inquiryType: defaultInquiryType,
    productName: defaultProductName,
    partNumber: defaultPartNumber,
    quantity: "",
    message: "",
  });

  const [error, setError] = useState("");

  function updateField(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const subject = `${form.inquiryType} — ${form.companyName}${
      form.partNumber ? ` — ${form.partNumber}` : ""
    }`;
    const body = [
      "Hello WirePump Sales Team,",
      "",
      "Please review my request below:",
      "",
      `Name: ${form.fullName}`,
      `Company: ${form.companyName}`,
      `Email: ${form.email}`,
      form.phone ? `Phone: ${form.phone}` : null,
      `Country: ${form.country}`,
      `Inquiry Type: ${form.inquiryType}`,
      form.partNumber ? `Part Number / MPN: ${form.partNumber}` : null,
      form.productName ? `Product Name: ${form.productName}` : null,
      form.quantity ? `Required Quantity: ${form.quantity}` : null,
      "",
      "Message / Equipment Details:",
      form.message,
    ]
      .filter((line): line is string => line !== null)
      .join("\n");
    const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SITE_CONFIG.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.location.assign(gmailHref);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-navy">
            Full Name <span className="text-accent-strong">*</span>
          </label>
          <input
            type="text"
            required
            value={form.fullName}
            onChange={(e) => updateField("fullName", e.target.value)}
            placeholder="e.g. Jordan Rivera"
            className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-base text-ink shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 sm:text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-navy">
            Company Name <span className="text-accent-strong">*</span>
          </label>
          <input
            type="text"
            required
            value={form.companyName}
            onChange={(e) => updateField("companyName", e.target.value)}
            placeholder="e.g. AeroTech Maintenance LLC"
            className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-base text-ink shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 sm:text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-navy">
            Business Email <span className="text-accent-strong">*</span>
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="name@company.com"
            className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-base text-ink shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 sm:text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-navy">
            Phone Number
          </label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            placeholder="+1 (713) 000-0000"
            className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-base text-ink shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 sm:text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-navy">
            Country <span className="text-accent-strong">*</span>
          </label>
          <input
            type="text"
            required
            value={form.country}
            onChange={(e) => updateField("country", e.target.value)}
            placeholder="United States"
            className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-base text-ink shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 sm:text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-navy">
            Inquiry Type
          </label>
          <select
            value={form.inquiryType}
            onChange={(e) =>
              updateField(
                "inquiryType",
                e.target.value as typeof form.inquiryType
              )
            }
            className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-base text-ink shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 sm:text-sm"
          >
            <option value="Request a Quote">Request a Quote</option>
            <option value="Product Information">Product Information</option>
            <option value="Bulk Order Inquiry">Bulk Order Inquiry</option>
            <option value="Availability Inquiry">Availability Inquiry</option>
            <option value="Technical Specification">Technical Specification</option>
            <option value="Contact Sales">Contact Sales</option>
          </select>
        </div>
      </div>

      {!compact && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy">
              Part Number / MPN
            </label>
            <input
              type="text"
              value={form.partNumber}
              onChange={(e) => updateField("partNumber", e.target.value)}
              placeholder="e.g. L250-2369F"
              className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 font-mono text-base text-ink shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy">
              Product Name
            </label>
            <input
              type="text"
              value={form.productName}
              onChange={(e) => updateField("productName", e.target.value)}
              placeholder="e.g. LM2500 turbine blade"
              className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-base text-ink shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy">
              Required Quantity
            </label>
            <input
              type="text"
              value={form.quantity}
              onChange={(e) => updateField("quantity", e.target.value)}
              placeholder="e.g. 2"
              className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-base text-ink shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 sm:text-sm"
            />
          </div>
        </div>
      )}

      <div>
        <label className="mb-1 block text-xs font-semibold text-navy">
          Message / Equipment Details <span className="text-accent-strong">*</span>
        </label>
        <textarea
          required
          rows={compact ? 4 : 5}
          value={form.message}
          onChange={(e) => updateField("message", e.target.value)}
          placeholder="Include engine/turbine model, required documentation (e.g., CoC / release certificates), target delivery date, or additional line items..."
          className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-base text-ink shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 sm:text-sm"
        />
        <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-muted">
          <Mail className="h-3.5 w-3.5 text-primary" />
          Need to send a spreadsheet BOM or drawing? Email it directly to{" "}
          <span className="font-medium text-navy">{SITE_CONFIG.email}</span>.
        </p>
      </div>

      <button
        type="submit"
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-7 py-3.5 text-sm font-bold text-white shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-primary-hover sm:w-auto"
      >
        <Send className="h-4 w-4" />
        Submit B2B Inquiry
      </button>
    </form>
  );
}
