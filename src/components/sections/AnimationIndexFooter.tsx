"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { NLC_ASSETS, type WorldMode } from "@/lib/nlc-constants";
import { LOGISTICS_CONTACT } from "@/lib/logistics-config";

interface AnimationIndexFooterProps {
  world: WorldMode;
  onNavigate?: (selector: string, label?: string) => void;
  onBackToTop: () => void;
}

export function AnimationIndexFooter({
  world,
  onBackToTop,
}: AnimationIndexFooterProps) {
  return (
    <footer
      className="relative z-20 border-t backdrop-blur-xl"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-glass-strong)",
      }}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 sm:py-16">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex items-center gap-4">
            <div
              className="flex h-14 w-20 items-center justify-center rounded-2xl border p-1.5"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: world === "dark" ? "#050507" : "#F6F4EF",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={world === "dark" ? NLC_ASSETS.logoDark : NLC_ASSETS.logoLight}
                alt="NLC Narayana Logistics & Construction"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <p className="font-display text-lg font-semibold tracking-[0.06em]">
                NARAYANA
              </p>
              <p
                className="font-mono text-[10px] uppercase tracking-[0.26em]"
                style={{ color: "var(--fg-muted)" }}
              >
                Logistics &amp; Construction
              </p>
              <p
                className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs"
                style={{ color: "var(--fg-secondary)" }}
              >
                <span>{LOGISTICS_CONTACT.headOffice}</span>
                <span aria-hidden="true" style={{ color: "var(--fg-muted)" }}>·</span>
                <a
                  href={LOGISTICS_CONTACT.phoneHref}
                  className="hover:underline"
                >
                  {LOGISTICS_CONTACT.phoneDisplay}
                </a>
                <span aria-hidden="true" style={{ color: "var(--fg-muted)" }}>·</span>
                <a
                  href={`mailto:${LOGISTICS_CONTACT.email}`}
                  className="hover:underline break-all"
                >
                  {LOGISTICS_CONTACT.email}
                </a>
              </p>
              <p
                className="mt-1 text-xs"
                style={{ color: "var(--fg-muted)" }}
              >
                © {new Date().getFullYear()} Narayana Logistics &amp; Construction. All rights reserved.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/logistics"
              className="nlc-focus rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors hover:border-[#D8920A]"
              style={{
                borderColor: "var(--border-subtle)",
                color: "var(--fg-secondary)",
              }}
            >
              Logistics
            </Link>
            <Link
              href="/construction"
              className="nlc-focus rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors hover:border-[#D8920A]"
              style={{
                borderColor: "var(--border-subtle)",
                color: "var(--fg-secondary)",
              }}
            >
              Construction
            </Link>
            <button
              type="button"
              onClick={onBackToTop}
              className="nlc-focus nlc-btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
              aria-label="Back to welcome stage with circular portal transition"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
              <span>Back to Top</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
