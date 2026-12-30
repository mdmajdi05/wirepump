export const SITE_CONFIG = {
  name: "WirePump",
  legalName: "WirePump Aviation & Turbine Supply",
  domain: "wirepump.com",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://wirepump.com",
  tagline: "Precision Aviation, Turbine & Fluid-System Spare Parts Sourcing",
  canonicalDefinition:
    "WirePump (WirePump Aviation & Turbine Supply) is an independent, quotation-based B2B supplier headquartered in Houston, Texas, providing aircraft spare parts, industrial gas turbine components, instrumentation, valves, automation controls, electrical components, rotating equipment, and aviation test equipment to maintenance, reliability, and procurement teams worldwide.",
  description:
    "WirePump is a B2B quotation-based supplier of aircraft spare parts, industrial gas turbine components, instrumentation, valves, automation controls, rotating equipment, electrical components, and aviation test equipment sourced globally from Houston, Texas.",
  email: "sales@wirepump.com",
  contactEmail: "contactus@wirepump.com",
  phone: "+1 713-766-0381",
  phoneHref: "tel:+17137660381",
  address: {
    street: "12436 FM 1960 Rd W Unit #1480",
    city: "Houston",
    state: "TX",
    postalCode: "77065",
    country: "USA",
    countryCode: "US",
    full: "12436 FM 1960 Rd W Unit #1480, Houston, TX 77065, USA",
  },
  hours: "Monday – Friday, 8:00 AM – 6:00 PM CST (24/7 AOG Inquiry Email)",
  social: {
    // [NEEDS INPUT] Add verified official profile URLs only; empty strings are omitted from JSON-LD sameAs.
    linkedin: "",
  },
} as const;

export const MAIN_NAV = [
  { label: "Home", href: "/" },
  { label: "Categories", href: "/categories" },
  { label: "Products", href: "/products" },
  { label: "Brands", href: "/brands" },
  { label: "Quality", href: "/quality-compliance" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export interface FaqItem {
  question: string;
  answer: string;
}
