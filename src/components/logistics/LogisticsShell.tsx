"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle, Phone, X } from "lucide-react";
import {
  LOGISTICS_CONTACT,
  buildWhatsAppUrl,
} from "@/lib/logistics-config";
import { NLC_ASSETS } from "@/lib/nlc-constants";

const LOGISTICS_NAV = [
  { href: "/logistics", label: "Home" },
  { href: "/logistics/services", label: "Services" },
  { href: "/logistics/fleet", label: "Fleet" },
  { href: "/logistics/coverage", label: "Coverage" },
  { href: "/logistics/quote", label: "Get a Quote" },
  { href: "/logistics/about", label: "About" },
  { href: "/logistics/contact", label: "Contact" },
];

const FOOTER_LINKS = [
  { href: "/logistics/careers", label: "Careers" },
  { href: "/logistics/faqs", label: "FAQs" },
  { href: "/logistics/privacy-policy", label: "Privacy Policy" },
  { href: "/logistics/terms", label: "Terms" },
];

export function LogisticsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const waHref = buildWhatsAppUrl(
    "Hello NLC Logistics team, I would like to enquire about freight / transport services."
  );

  return (
    <div
      data-division="logistics"
      className="min-h-screen bg-[#050507] text-[#F4F1EA] flex flex-col"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:rounded-full focus:bg-[#F0A818] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#070709]"
      >
        Skip to main content
      </a>
      {/* Persistent Logistics Header */}
      <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 lg:px-10 pt-3">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 rounded-full border border-[#4B8FD1]/30 bg-[#070B12]/85 px-3 sm:px-5 py-2 backdrop-blur-xl shadow-2xl">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="nlc-focus flex items-center gap-2 rounded-full pr-2"
              aria-label="Back to NLC Welcome Page"
            >
              <span className="flex h-8 w-11 items-center justify-center rounded-full border border-[#D8920A]/45 bg-[#050507] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={NLC_ASSETS.logoDark}
                  alt="NLC emblem"
                  className="h-7 w-auto object-contain"
                />
              </span>
              <span className="hidden sm:flex flex-col leading-none">
                <span className="font-display text-xs font-bold tracking-[0.2em]">
                  NLC
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#7EB5EA]">
                  Logistics
                </span>
              </span>
            </Link>
          </div>

          {/* Desktop 8-page Logistics Nav */}
          <nav
            aria-label="Logistics navigation"
            className="hidden xl:flex items-center gap-0.5"
          >
            {LOGISTICS_NAV.map((item) => {
              const active =
                item.href === "/logistics"
                  ? pathname === "/logistics"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nlc-focus rounded-full px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                    active
                      ? "bg-[#164875]/65 text-[#F0A818] border border-[#4B8FD1]/45"
                      : "text-[#C7CDD6] hover:text-white hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Quick Actions + Division Switch */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/construction"
              className="nlc-focus hidden md:inline-flex items-center rounded-full border border-[#D8920A]/40 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F0A818] transition-colors hover:bg-[#D8920A]/15"
            >
              Construction
            </Link>
            <a
              href={LOGISTICS_CONTACT.phoneHref}
              className="nlc-focus inline-flex h-9 w-9 sm:w-auto items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 sm:px-3 text-[11px] font-medium text-white hover:border-[#4B8FD1]"
              aria-label="Call NLC Logistics"
            >
              <Phone className="h-3.5 w-3.5 text-[#7EB5EA]" aria-hidden="true" />
              <span className="hidden sm:inline">Call</span>
            </a>
            <Link
              href="/logistics/quote"
              className="nlc-focus nlc-btn-gold hidden sm:inline-flex items-center rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]"
            >
              Quote
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="nlc-focus xl:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="logistics-mobile-menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            id="logistics-mobile-menu"
            className="xl:hidden mx-auto mt-2 max-w-[1440px] rounded-3xl border border-[#4B8FD1]/35 bg-[#070B12]/95 p-4 backdrop-blur-2xl shadow-2xl"
          >
            <nav aria-label="Mobile logistics navigation" className="grid grid-cols-2 gap-2">
              {LOGISTICS_NAV.map((item) => {
                const active =
                  item.href === "/logistics"
                    ? pathname === "/logistics"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] ${
                      active
                        ? "border-[#4B8FD1]/60 bg-[#164875]/45 text-[#F0A818]"
                        : "border-white/10 text-[#C7CDD6]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
              <Link
                href="/construction"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-xl border border-[#D8920A]/45 px-3 py-2 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-[#F0A818]"
              >
                Switch to Construction
              </Link>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1B7F4B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#176C40]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1">{children}</main>

      {/* Floating Click-to-Call & WhatsApp Actions */}
      <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-2">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp NLC Logistics"
          className="nlc-focus inline-flex items-center gap-2 rounded-full bg-[#1B7F4B] px-4 py-2.5 text-xs font-semibold text-white shadow-xl transition-transform hover:scale-105"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
        <a
          href={LOGISTICS_CONTACT.phoneHref}
          aria-label="Call NLC Logistics"
          className="nlc-focus inline-flex items-center gap-2 rounded-full border border-[#4B8FD1]/50 bg-[#0B223A]/90 px-4 py-2.5 text-xs font-semibold text-white shadow-xl backdrop-blur-md transition-transform hover:scale-105"
        >
          <Phone className="h-4 w-4 text-[#7EB5EA]" aria-hidden="true" />
          <span className="hidden sm:inline">Call Now</span>
        </a>
      </div>

      {/* Logistics Footer with Careers, FAQs, Privacy Policy, and Terms */}
      <footer className="border-t border-[#4B8FD1]/25 bg-[#06090F]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-14 pb-28 sm:pb-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-16 items-center justify-center rounded-xl border border-[#D8920A]/40 bg-[#050507] p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={NLC_ASSETS.logoDark}
                    alt="NLC Narayana Logistics & Construction"
                    className="h-full w-full object-contain"
                  />
                </span>
                <div>
                  <p className="font-display text-lg font-semibold tracking-[0.06em]">
                    NLC LOGISTICS
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7EB5EA]">
                    Narayana Logistics &amp; Construction
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-md text-sm text-[#B7B3AA]">
                Commercial freight transportation, fleet operations, container haulage, and warehousing solutions across India.
              </p>
              <div className="mt-4 flex flex-col gap-1 text-xs text-[#C7CDD6]">
                <span>{LOGISTICS_CONTACT.headOffice}</span>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <a href={LOGISTICS_CONTACT.phoneHref} className="hover:text-[#F0A818] transition-colors">
                    {LOGISTICS_CONTACT.phoneDisplay}
                  </a>
                  <span aria-hidden="true" className="text-white/25">·</span>
                  <a href={`mailto:${LOGISTICS_CONTACT.email}`} className="hover:text-[#F0A818] transition-colors break-all">
                    {LOGISTICS_CONTACT.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="md:col-span-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#F0A818]">
                Logistics Pages
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-[#C7CDD6]">
                {LOGISTICS_NAV.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="hover:text-[#F0A818] transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="md:col-span-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#F0A818]">
                Company &amp; Legal
              </p>
              <div className="mt-3 flex flex-col gap-2 text-sm text-[#C7CDD6]">
                {FOOTER_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="hover:text-[#F0A818] transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#848078]">
            <span>© {new Date().getFullYear()} Narayana Logistics &amp; Construction</span>
            <div className="flex items-center gap-4">
              <Link href="/" className="hover:text-white">
                Welcome Page
              </Link>
              <Link href="/construction" className="hover:text-[#F0A818]">
                Construction Division
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
