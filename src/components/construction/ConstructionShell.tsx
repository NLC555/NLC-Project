"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle, Phone, X } from "lucide-react";
import {
  CONSTRUCTION_CONTACT,
  buildConstructionWhatsAppUrl,
} from "@/lib/construction-config";
import { NLC_ASSETS } from "@/lib/nlc-constants";

const CONSTRUCTION_NAV = [
  { href: "/construction", label: "Home" },
  { href: "/construction/services", label: "Services" },
  { href: "/construction/projects", label: "Projects" },
  { href: "/construction/equipment", label: "Equipment" },
  { href: "/construction/quote", label: "Consultation" },
  { href: "/construction/contact", label: "Contact" },
];

export function ConstructionShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const waHref = buildConstructionWhatsAppUrl(
    "Hello NLC Construction team, I would like to discuss a construction / infrastructure project."
  );

  return (
    <div
      data-division="construction"
      className="min-h-screen bg-[#070605] text-[#F4F1EA] flex flex-col"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:rounded-full focus:bg-[#F0A818] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#070709]"
      >
        Skip to main content
      </a>
      <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 lg:px-10 pt-3">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 rounded-full border border-[#D8920A]/35 bg-[#0F0C08]/85 px-3 sm:px-5 py-2 backdrop-blur-xl shadow-2xl">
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
              <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#F0A818]">
                Construction
              </span>
            </span>
          </Link>

          <nav
            aria-label="Construction navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {CONSTRUCTION_NAV.map((item) => {
              const active =
                item.href === "/construction"
                  ? pathname === "/construction"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nlc-focus rounded-full px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                    active
                      ? "bg-[#D8920A]/25 text-[#F0A818] border border-[#F0A818]/45"
                      : "text-[#D4CEC2] hover:text-white hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/logistics"
              className="nlc-focus hidden md:inline-flex items-center rounded-full border border-[#4B8FD1]/45 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7EB5EA] transition-colors hover:bg-[#164875]/30"
            >
              Logistics
            </Link>
            <a
              href={CONSTRUCTION_CONTACT.phoneHref}
              className="nlc-focus inline-flex h-9 w-9 sm:w-auto items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 sm:px-3 text-[11px] font-medium text-white hover:border-[#F0A818]"
              aria-label="Call NLC Construction"
            >
              <Phone className="h-3.5 w-3.5 text-[#F0A818]" />
              <span className="hidden sm:inline">Call</span>
            </a>
            <Link
              href="/construction/quote"
              className="nlc-focus nlc-btn-gold hidden sm:inline-flex items-center rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]"
            >
              Enquire
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="nlc-focus lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="construction-mobile-menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            id="construction-mobile-menu"
            className="lg:hidden mx-auto mt-2 max-w-[1440px] rounded-3xl border border-[#D8920A]/35 bg-[#0F0C08]/95 p-4 backdrop-blur-2xl shadow-2xl"
          >
            <nav aria-label="Mobile construction navigation" className="grid grid-cols-2 gap-2">
              {CONSTRUCTION_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-white/10 px-3.5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#D4CEC2]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <Link
              href="/logistics"
              onClick={() => setMobileOpen(false)}
              className="mt-3 block rounded-xl border border-[#4B8FD1]/45 px-3 py-2 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-[#7EB5EA]"
            >
              Switch to Logistics
            </Link>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">{children}</main>

      <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-2">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp NLC Construction"
          className="nlc-focus inline-flex items-center gap-2 rounded-full bg-[#1B7F4B] px-4 py-2.5 text-xs font-semibold text-white shadow-xl"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
        <a
          href={CONSTRUCTION_CONTACT.phoneHref}
          aria-label="Call NLC Construction"
          className="nlc-focus inline-flex items-center gap-2 rounded-full border border-[#D8920A]/50 bg-[#1A1308]/90 px-4 py-2.5 text-xs font-semibold text-white shadow-xl"
        >
          <Phone className="h-4 w-4 text-[#F0A818]" />
          <span className="hidden sm:inline">Call Now</span>
        </a>
      </div>

      <footer className="border-t border-[#D8920A]/25 bg-[#0A0805]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-12 pb-28 sm:pb-24 lg:pr-44 flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="font-display text-lg font-semibold tracking-[0.06em]">
              NLC CONSTRUCTION
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F0A818]">
              Civil · Structural · Infrastructure · Projects
            </p>
            <div className="mt-3 flex flex-col gap-1 text-xs text-[#C7BFAF]">
              <span>{CONSTRUCTION_CONTACT.address}</span>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <a href={CONSTRUCTION_CONTACT.phoneHref} className="hover:text-[#F0A818] transition-colors">
                  {CONSTRUCTION_CONTACT.phoneDisplay}
                </a>
                <span aria-hidden="true" className="text-white/25">·</span>
                <a href={`mailto:${CONSTRUCTION_CONTACT.email}`} className="hover:text-[#F0A818] transition-colors break-all">
                  {CONSTRUCTION_CONTACT.email}
                </a>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#C7BFAF]">
            <Link href="/construction/services" className="hover:text-[#F0A818]">Services</Link>
            <Link href="/construction/projects" className="hover:text-[#F0A818]">Projects</Link>
            <Link href="/construction/equipment" className="hover:text-[#F0A818]">Equipment</Link>
            <Link href="/construction/quote" className="hover:text-[#F0A818]">Consultation</Link>
            <Link href="/logistics" className="text-[#7EB5EA] hover:underline">Logistics Division</Link>
            <Link href="/" className="hover:text-white">Welcome</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
