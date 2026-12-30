import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-nlc-sans",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-nlc-display",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-nlc-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  alternates: {
    canonical: "./",
  },
  title: "NLC — Narayana Logistics & Construction",
  description:
    "Narayana Logistics & Construction — commercial freight transportation, fleet operations, civil engineering, and infrastructure execution.",
  applicationName: "NLC — Narayana Logistics & Construction",
  openGraph: {
    title: "NLC — Narayana Logistics & Construction",
    description:
      "Unified corporate experience for Narayana Logistics & Construction.",
    type: "website",
    images: [{ url: "/images/nlc-logo.png", width: 1536, height: 1024, alt: "NLC Narayana Logistics & Construction Emblem" }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#050507" },
    { media: "(prefers-color-scheme: light)", color: "#F6F4EF" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Narayana Logistics & Construction",
    alternateName: "NLC",
    url: siteUrl,
    logo: `${siteUrl}/images/nlc-logo.png`,
    email: "narayanalogistics555@gmail.com",
    telephone: "+918720005255",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Lakholi Main Road",
      addressLocality: "Reewa",
      addressCountry: "IN",
    },
  };

  return (
    <html
      lang="en"
      data-world="dark"
      className={`${barlow.variable} ${barlowCondensed.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[#D8920A]/30 selection:text-inherit overflow-x-clip">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
