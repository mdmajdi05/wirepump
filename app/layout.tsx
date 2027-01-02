import type { Metadata } from "next";
import Script from "next/script";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import QuoteModal from "@/components/QuoteModal";
import ChatbotWidget from "@/components/ChatbotWidget";
import JsonLd from "@/components/JsonLd";
import { getFeaturedSiteCategories } from "@/lib/data";
import { buildOrganizationSchema, buildWebsiteSchema } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.name} | Aviation & Turbine Spare Parts Supplier`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  verification: {
    google: "Dr7nlWJLNFtLQoOAinse8bMdysJ3yO9k0ENJCDc5H0I",
    other: {
      "msvalidate.01": "49F1D9786DD0EE7E989DEA3F617D7A53",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const categories = getFeaturedSiteCategories();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} ${spaceGrotesk.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-white text-ink antialiased">
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-KBW23BPM"
          strategy="afterInteractive"
        />
        <Script id="gtm-gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
        <JsonLd data={buildOrganizationSchema()} />
        <JsonLd data={buildWebsiteSchema()} />
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer categories={categories} />
          <QuoteModal />
          <ChatbotWidget />
        </Providers>
      </body>
    </html>
  );
}
