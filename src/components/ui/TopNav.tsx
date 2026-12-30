"use client";

import React from "react";
import Link from "next/link";
import { Moon, RotateCcw, Sun } from "lucide-react";
import { NLC_ASSETS, type WorldMode } from "@/lib/nlc-constants";

interface TopNavProps {
  world: WorldMode;
  activeSection: string;
  onNavigate: (selector: string, label?: string) => void;
  onToggleWorld: (ev: React.MouseEvent<HTMLButtonElement>) => void;
  onReplayIntro: () => void;
}

const NAV_ITEMS = [
  { href: "/logistics", label: "Logistics" },
  { href: "/construction", label: "Construction" },
];

export function TopNav({
  world,
  activeSection,
  onNavigate,
  onToggleWorld,
  onReplayIntro,
}: TopNavProps) {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 px-2 sm:px-6 lg:px-10 pt-3 sm:pt-4 pointer-events-none"
      role="banner"
    >
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto mx-auto flex max-w-[1440px] items-center justify-between gap-1.5 sm:gap-3 rounded-full border px-2 sm:px-5 py-1.5 sm:py-2 backdrop-blur-xl transition-colors duration-500"
        style={{
          backgroundColor: "var(--bg-glass)",
          borderColor: "var(--border-subtle)",
        }}
      >
        {/* Compact NLC Identity Mark */}
        <button
          type="button"
          onClick={() => onNavigate("#welcome", "PORTAL · WELCOME")}
          className="nlc-focus flex shrink-0 items-center gap-2 rounded-full pr-1 sm:pr-2 text-left group"
          aria-label="NLC Narayana Logistics & Construction Home"
        >
          <span
            className="relative flex h-8 w-10 sm:w-11 items-center justify-center overflow-hidden rounded-full border transition-transform duration-300 group-hover:scale-105"
            style={{
              borderColor: "var(--border-strong)",
              backgroundColor:
                world === "dark" ? "#0A0A0D" : "#FFFFFF",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={world === "dark" ? NLC_ASSETS.logoDark : NLC_ASSETS.logoLight}
              alt="NLC emblem"
              className="h-6 sm:h-7 w-auto object-contain"
            />
          </span>
          <span className="hidden sm:flex flex-col leading-none">
            <span className="font-display text-xs font-bold tracking-[0.22em]">
              NLC
            </span>
            <span
              className="font-mono text-[9px] uppercase tracking-[0.22em]"
              style={{ color: "var(--fg-muted)" }}
            >
              Narayana
            </span>
          </span>
        </button>

        {/* Center Navigation — Strictly 2 Division Tabs linking to full pages */}
        <div className="flex min-w-0 items-center gap-0.5 sm:gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeSection === item.href ||
              (item.href === "/logistics" && activeSection === "#logistics") ||
              (item.href === "/construction" && activeSection === "#construction");
            return (
              <Link
                key={item.href}
                href={item.href}
                className="nlc-focus relative rounded-full px-2 sm:px-3.5 py-1.5 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.08em] sm:tracking-[0.16em] whitespace-nowrap transition-colors duration-300 hover:bg-[#D8920A]/15 hover:text-[var(--accent-gold-text)]"
                style={{
                  color: isActive
                    ? "var(--accent-gold-text)"
                    : "var(--fg-secondary)",
                  backgroundColor: isActive
                    ? "var(--glow-gold)"
                    : "transparent",
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* World Toggle & Replay Controls */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onReplayIntro}
            className="nlc-focus inline-flex h-8 w-8 sm:h-auto sm:w-auto items-center justify-center gap-1.5 rounded-full border sm:px-3 sm:py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-all duration-300 hover:border-[#D8920A]"
            style={{
              borderColor: "var(--border-subtle)",
              color: "var(--fg-secondary)",
            }}
            aria-label="Replay welcome camera and logo morph"
            title="Replay Intro"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Replay</span>
          </button>

          <button
            type="button"
            onClick={onToggleWorld}
            className="nlc-focus nlc-btn-gold inline-flex h-8 w-8 sm:h-auto sm:w-auto items-center justify-center gap-1.5 rounded-full sm:px-3.5 sm:py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]"
            aria-label={
              world === "dark"
                ? "Switch to Light World (Alabaster Gallery)"
                : "Switch to Dark World (Obsidian Studio)"
            }
          >
            {world === "dark" ? (
              <>
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>
        </div>
      </nav>
    </header>
  );
}
