"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

interface DivisionVideoHeroProps {
  videoSrc: string;
  posterSrc: string;
  accentOverlay: "logistics" | "construction";
  children: React.ReactNode;
  minHeightClass?: string;
}

export function DivisionVideoHero({
  videoSrc,
  posterSrc,
  accentOverlay,
  children,
  minHeightClass = "min-h-[68svh] sm:min-h-[82svh]",
}: DivisionVideoHeroProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const togglePlayback = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  const scrimGradient =
    accentOverlay === "logistics"
      ? "linear-gradient(125deg, rgba(6,16,30,0.88) 0%, rgba(11,34,58,0.68) 52%, rgba(5,5,7,0.84) 100%)"
      : "linear-gradient(125deg, rgba(16,13,9,0.88) 0%, rgba(30,24,16,0.66) 52%, rgba(5,5,7,0.86) 100%)";

  // Keep the primary subject framed across narrow portrait phones and widescreens:
  // In logistics-bg.mp4 the semi-truck sits on the left (~24% X); in logistics-truck.jpg
  // poster it sits right-of-center (~60% X).
  const videoPositionClass =
    accentOverlay === "logistics"
      ? "object-[24%_48%] sm:object-[28%_48%] lg:object-center"
      : "object-center";

  const posterPositionClass =
    accentOverlay === "logistics"
      ? "object-[60%_center] lg:object-center"
      : "object-center";

  // Match video poster to exact first frame of logistics-bg.mp4 so framing matches smoothly on load
  const effectivePosterSrc =
    accentOverlay === "logistics" ? "/images/logistics-frame.jpg" : posterSrc;

  return (
    <section
      className={`relative ${minHeightClass} w-full overflow-hidden flex items-center pt-28 pb-16`}
    >
      {/* Background video (disabled cleanly under prefers-reduced-motion) */}
      {!reducedMotion ? (
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover ${videoPositionClass}`}
          src={videoSrc}
          poster={effectivePosterSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={posterSrc}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover ${posterPositionClass}`}
        />
      )}

      {/* High-contrast WCAG-safe atmospheric scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: scrimGradient }}
      />

      {/* Bottom fade into page canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050507] to-transparent"
      />

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {children}
      </div>

      {/* Accessible Video Play/Pause Control (WCAG 2.2.2) */}
      {!reducedMotion && (
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={paused ? "Play background video" : "Pause background video"}
          className="nlc-focus absolute bottom-5 left-4 sm:left-auto sm:right-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/75 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur-md transition-colors hover:border-[#F0A818]"
        >
          {paused ? (
            <>
              <Play className="h-3 w-3 text-[#F0A818]" aria-hidden="true" />
              <span>Play Video</span>
            </>
          ) : (
            <>
              <Pause className="h-3 w-3 text-[#F0A818]" aria-hidden="true" />
              <span>Pause Video</span>
            </>
          )}
        </button>
      )}
    </section>
  );
}
