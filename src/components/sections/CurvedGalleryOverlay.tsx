"use client";

import React from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { GALLERY_CARDS, type WorldMode } from "@/lib/nlc-constants";
import { TextDecode } from "@/components/ui/TextDecode";

interface CurvedGalleryOverlayProps {
  world: WorldMode;
  activeIndex: number;
  decodeKey: number;
  reducedMotion: boolean;
  onSelectIndex: (index: number) => void;
  onInspectCard: (index: number) => void;
}

export function CurvedGalleryOverlay({
  world,
  activeIndex,
  decodeKey,
  reducedMotion,
  onSelectIndex,
  onInspectCard,
}: CurvedGalleryOverlayProps) {
  const card = GALLERY_CARDS[activeIndex] ?? GALLERY_CARDS[0];
  const prev = () =>
    onSelectIndex(
      (activeIndex - 1 + GALLERY_CARDS.length) % GALLERY_CARDS.length
    );
  const next = () =>
    onSelectIndex((activeIndex + 1) % GALLERY_CARDS.length);

  return (
    <section
      id="gallery"
      aria-label="Interactive 3D curved gallery"
      className="relative z-20 flex min-h-[115svh] flex-col justify-end px-4 sm:px-6 lg:px-10 py-24 sm:py-28 pointer-events-none"
    >
      {/* Reduced-motion static grid fallback (only visible if prefers-reduced-motion) */}
      {reducedMotion && (
        <div className="pointer-events-auto mx-auto my-10 grid w-full max-w-[1440px] grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {GALLERY_CARDS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onInspectCard(idx)}
              className="nlc-focus group overflow-hidden rounded-2xl border p-3 text-left transition-colors hover:border-[#D8920A]"
              style={{
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--bg-surface)",
              }}
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-black/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={world === "dark" ? item.srcDark : item.srcLight}
                  alt={item.alt}
                  className="h-full w-full object-contain"
                />
              </div>
              <p className="mt-3 font-mono text-[10px] tracking-[0.2em]" style={{ color: "var(--accent-gold-text)" }}>
                {item.indexLabel} · {item.title}
              </p>
              <p className="mt-1 text-xs" style={{ color: "var(--fg-muted)" }}>
                {item.subtitle}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Bottom Floating Gallery Bar */}
      <div className="pointer-events-auto mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4">
        <div
          className="flex min-w-[260px] flex-1 max-w-xl items-center justify-between gap-4 rounded-2xl border px-5 py-4 backdrop-blur-xl"
          style={{
            backgroundColor: "var(--bg-glass)",
            borderColor: "var(--border-strong)",
          }}
        >
          <div className="min-w-0">
            <p
              className="font-mono text-[10px] uppercase tracking-[0.24em]"
              style={{ color: "var(--accent-gold-text)" }}
            >
              {card.indexLabel} / 0{GALLERY_CARDS.length} ·{" "}
              <TextDecode
                text={card.title}
                triggerKey={activeIndex + decodeKey * 10}
                speedMs={20}
                playOnView={false}
                reducedMotion={reducedMotion}
              />
            </p>
            <p
              className="mt-1 truncate text-xs sm:text-sm"
              style={{ color: "var(--fg-secondary)" }}
            >
              {card.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onInspectCard(activeIndex)}
            className="nlc-focus shrink-0 rounded-full border p-2.5 transition-colors hover:border-[#D8920A] hover:bg-[#D8920A]/15"
            style={{ borderColor: "var(--border-subtle)" }}
            aria-label={`Inspect ${card.title}`}
            title="Inspect full visual"
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Buttons + Dots */}
        <div
          className="flex items-center gap-2 rounded-full border p-1.5 backdrop-blur-xl"
          style={{
            backgroundColor: "var(--bg-glass)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <button
            type="button"
            onClick={prev}
            className="nlc-focus flex h-10 w-10 items-center justify-center rounded-full border transition-colors hover:border-[#D8920A] hover:bg-[#D8920A]/15"
            style={{ borderColor: "var(--border-subtle)" }}
            aria-label="Previous gallery panel"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1.5 px-2" role="tablist" aria-label="Gallery panels">
            {GALLERY_CARDS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`View ${item.title}`}
                onClick={() => onSelectIndex(idx)}
                className="nlc-focus h-2 rounded-full transition-all duration-300"
                style={{
                  width: idx === activeIndex ? "24px" : "8px",
                  backgroundColor:
                    idx === activeIndex
                      ? "var(--accent-gold)"
                      : "var(--border-subtle)",
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={next}
            className="nlc-focus flex h-10 w-10 items-center justify-center rounded-full border transition-colors hover:border-[#D8920A] hover:bg-[#D8920A]/15"
            style={{ borderColor: "var(--border-subtle)" }}
            aria-label="Next gallery panel"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
