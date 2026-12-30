"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import {
  Camera,
  CircleDot,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
  SunMoon,
  Type,
  X,
} from "lucide-react";
import type { ParticlePhase, WorldMode } from "@/lib/nlc-constants";

interface AnimationDeckProps {
  world: WorldMode;
  particlePhase: ParticlePhase;
  paused: boolean;
  onToggleWorld: (ev: React.MouseEvent<HTMLButtonElement>) => void;
  onTriggerPortal: () => void;
  onCycleParticles: () => void;
  onTriggerDecode: () => void;
  onReplayCamera: () => void;
  onTogglePause: () => void;
}

export function AnimationDeck({
  world,
  particlePhase,
  paused,
  onToggleWorld,
  onTriggerPortal,
  onCycleParticles,
  onTriggerDecode,
  onReplayCamera,
  onTogglePause,
}: AnimationDeckProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <aside
      aria-label="Interactive animation controls"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-2.5"
    >
      <AnimatePresence>
        {open && (
          <m.div
            id="motion-deck-panel"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="w-[336px] max-w-[calc(100vw-2rem)] rounded-2xl border p-3.5 shadow-2xl backdrop-blur-2xl"
            style={{
              backgroundColor: "var(--bg-glass-strong)",
              borderColor: "var(--border-strong)",
            }}
          >
            <div className="mb-3 flex items-center justify-between border-b pb-2" style={{ borderColor: "var(--border-subtle)" }}>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em]" style={{ color: "var(--accent-gold-text)" }}>
                  Stage Controls
                </p>
                <p className="text-[11px]" style={{ color: "var(--fg-muted)" }}>
                  Theme, portal &amp; camera controls
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="nlc-focus flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[#D8920A]/15"
                aria-label="Collapse animation deck"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <DeckButton
                icon={SunMoon}
                label={world === "dark" ? "Light World" : "Dark World"}
                onClick={onToggleWorld}
              />
              <DeckButton
                icon={CircleDot}
                label="Portal Iris"
                onClick={onTriggerPortal}
              />
              <DeckButton
                icon={Sparkles}
                label={`Morph: ${particlePhase}`}
                onClick={onCycleParticles}
              />
              <DeckButton
                icon={Type}
                label="Decode Text"
                onClick={onTriggerDecode}
              />
              <DeckButton
                icon={Camera}
                label="Replay Cam"
                onClick={onReplayCamera}
              />
            </div>

            <button
              type="button"
              onClick={onTogglePause}
              className="nlc-focus mt-2 flex w-full items-center justify-center gap-2 rounded-xl border py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors hover:border-[#D8920A]"
              style={{
                borderColor: "var(--border-subtle)",
                color: paused ? "var(--accent-gold-text)" : "var(--fg-secondary)",
              }}
            >
              {paused ? (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Resume Motion</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause Motion</span>
                </>
              )}
            </button>
          </m.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="nlc-focus flex items-center gap-2 rounded-full border px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] shadow-xl backdrop-blur-xl transition-transform duration-300 hover:scale-[1.03]"
        style={{
          backgroundColor: "var(--bg-glass-strong)",
          borderColor: "var(--border-strong)",
          color: "var(--fg-primary)",
        }}
        aria-expanded={open}
        aria-controls="motion-deck-panel"
        aria-label="Toggle Animation Deck controls"
      >
        <SlidersHorizontal
          className="h-3.5 w-3.5"
          style={{ color: "var(--accent-gold-text)" }}
          aria-hidden="true"
        />
        <span>{open ? "Close Deck" : "Motion Deck"}</span>
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{
            backgroundColor: paused ? "#848078" : "#F0A818",
          }}
          aria-hidden="true"
        />
      </button>
    </aside>
  );
}

function DeckButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: (ev: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="nlc-focus flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left text-[10px] font-medium uppercase tracking-[0.1em] transition-colors hover:border-[#D8920A] hover:bg-[#D8920A]/10"
      style={{
        borderColor: "var(--border-subtle)",
        color: "var(--fg-secondary)",
      }}
    >
      <Icon
        className="h-3.5 w-3.5 shrink-0"
        aria-hidden="true"
      />
      <span className="truncate">{label}</span>
    </button>
  );
}
