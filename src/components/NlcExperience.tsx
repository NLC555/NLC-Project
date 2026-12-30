"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, LazyMotion, domAnimation, m } from "framer-motion";
import { ChevronDown, HardHat, Sparkles, Truck, X } from "lucide-react";
import Link from "next/link";
import type { StageCommands } from "@/components/three/NlcWebGLStage";
import {
  GALLERY_CARDS,
  NLC_ASSETS,
  type ParticlePhase,
  type WorldMode,
} from "@/lib/nlc-constants";
import { TopNav } from "@/components/ui/TopNav";
import { AnimationDeck } from "@/components/ui/AnimationDeck";
import { CircularPortal } from "@/components/ui/CircularPortal";
import { TextDecode } from "@/components/ui/TextDecode";
import { SplitText } from "@/components/ui/SplitText";
import { DivisionRevealBand } from "@/components/sections/DivisionRevealBand";
import { CurvedGalleryOverlay } from "@/components/sections/CurvedGalleryOverlay";
import { AnimationIndexFooter } from "@/components/sections/AnimationIndexFooter";

gsap.registerPlugin(ScrollTrigger);

// Dynamic client-only WebGL import (keeps SSR clean & fast)
const NlcWebGLStage = dynamic(
  () => import("@/components/three/NlcWebGLStage"),
  { ssr: false }
);

const PARTICLE_SEQUENCE: ParticlePhase[] = ["emblem", "corridor", "vortex"];

export function NlcExperience() {
  const [world, setWorld] = useState<WorldMode>("dark");
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeSection, setActiveSection] = useState("#welcome");
  const [particlePhase, setParticlePhase] = useState<ParticlePhase>("emblem");
  const [decodeKey, setDecodeKey] = useState(0);
  const [galleryActiveIndex, setGalleryActiveIndex] = useState(0);
  const [inspectedCardIdx, setInspectedCardIdx] = useState<number | null>(null);
  const [webglReady, setWebglReady] = useState(false);

  // Circular Portal state (Animation #4)
  const [portalState, setPortalState] = useState<{
    active: boolean;
    label?: string;
    origin: { x: number; y: number };
    targetWorld?: WorldMode;
  }>({
    active: false,
    origin: { x: 50, y: 50 },
  });

  const scrollProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const commandsRef = useRef<StageCommands | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const portalTimerRef = useRef<number | null>(null);

  // Detect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Sync world token attribute onto <html>
  useEffect(() => {
    document.documentElement.setAttribute("data-world", world);
  }, [world]);

  // Trigger circular portal transition cleanly
  const firePortal = useCallback(
    (
      options?: {
        label?: string;
        origin?: { x: number; y: number };
        targetWorld?: WorldMode;
        onMidpoint?: () => void;
      }
    ) => {
      if (portalTimerRef.current) {
        window.clearTimeout(portalTimerRef.current);
      }
      if (reducedMotion) {
        options?.onMidpoint?.();
        return;
      }
      setPortalState({
        active: true,
        label: options?.label,
        origin: options?.origin ?? { x: 50, y: 50 },
        targetWorld: options?.targetWorld,
      });
      if (options?.onMidpoint) {
        window.setTimeout(options.onMidpoint, 260);
      }
      portalTimerRef.current = window.setTimeout(() => {
        setPortalState((prev) => ({ ...prev, active: false }));
      }, 1120);
    },
    [reducedMotion]
  );

  // Always open "/" at the Welcome stage (never restore old mid-page scroll to #construction)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
      scrollProgressRef.current = 0;
    }
  }, []);

  // Welcome intro circular portal pulse on mount
  useEffect(() => {
    if (reducedMotion) return;
    firePortal({ label: "NARAYANA · LOGISTICS & CONSTRUCTION" });
    return () => {
      if (portalTimerRef.current) window.clearTimeout(portalTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lenis smooth scrolling (public desktop only, disabled for reduced-motion & touch)
  useEffect(() => {
    const updateScrollState = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollProgressRef.current = window.scrollY / maxScroll;

      // Active nav section tracking (strictly 2 nav tabs: Logistics & Construction)
      const sections = ["#logistics", "#construction"];
      let current = "";
      for (const sel of sections) {
        const el = document.querySelector(sel);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.45 && rect.bottom >= window.innerHeight * 0.2) {
            current = sel;
          }
        }
      }
      setActiveSection(current);
    };

    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (reducedMotion || !isFinePointer) {
      let lastY = window.scrollY;
      const onNativeScroll = () => {
        scrollVelocityRef.current = (window.scrollY - lastY) * 18;
        lastY = window.scrollY;
        updateScrollState();
      };
      window.addEventListener("scroll", onNativeScroll, { passive: true });
      updateScrollState();
      return () => window.removeEventListener("scroll", onNativeScroll);
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", (ev: { velocity: number }) => {
      scrollVelocityRef.current = ev.velocity * 45;
      updateScrollState();
      ScrollTrigger.update();
    });

    const onRaf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onRaf);
    gsap.ticker.lagSmoothing(0);
    updateScrollState();

    return () => {
      gsap.ticker.remove(onRaf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Navigation with circular portal transition
  const scrollToSection = useCallback(
    (selector: string, label?: string) => {
      firePortal({
        label,
        onMidpoint: () => {
          const el = document.querySelector(selector);
          if (!el) return;
          if (lenisRef.current) {
            lenisRef.current.scrollTo(el as HTMLElement, { duration: 1.1 });
          } else {
            el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
          }
        },
      });
    },
    [firePortal, reducedMotion]
  );

  // Dark / Light World Toggle driven by circular portal sweep (Animation #11)
  const handleToggleWorld = useCallback(
    (ev?: React.MouseEvent<HTMLButtonElement>) => {
      const nextWorld: WorldMode = world === "dark" ? "light" : "dark";
      const rect = ev?.currentTarget.getBoundingClientRect();
      const origin = rect
        ? {
            x: ((rect.left + rect.width / 2) / window.innerWidth) * 100,
            y: ((rect.top + rect.height / 2) / window.innerHeight) * 100,
          }
        : { x: 50, y: 50 };

      firePortal({
        label: nextWorld === "dark" ? "OBSIDIAN STUDIO" : "ALABASTER GALLERY",
        origin,
        targetWorld: nextWorld,
        onMidpoint: () => setWorld(nextWorld),
      });
    },
    [world, firePortal]
  );

  const handleReplayIntro = useCallback(() => {
    setDecodeKey((k) => k + 1);
    setParticlePhase("emblem");
    firePortal({
      label: "NLC · WELCOME STAGE",
      onMidpoint: () => {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { duration: 0.7 });
        } else {
          window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
        }
        commandsRef.current?.replayCamera();
      },
    });
  }, [firePortal, reducedMotion]);

  const handleCycleParticles = useCallback(() => {
    const nextIdx = (PARTICLE_SEQUENCE.indexOf(particlePhase) + 1) % PARTICLE_SEQUENCE.length;
    const next = PARTICLE_SEQUENCE[nextIdx];
    setParticlePhase(next);
    commandsRef.current?.setParticlePhase(next);
  }, [particlePhase]);

  const inspectedCard =
    inspectedCardIdx !== null ? GALLERY_CARDS[inspectedCardIdx] : null;

  const closeLightboxBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedBeforeLightboxRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (inspectedCardIdx === null) {
      lastFocusedBeforeLightboxRef.current?.focus();
      lastFocusedBeforeLightboxRef.current = null;
      return;
    }

    lastFocusedBeforeLightboxRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeLightboxBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setInspectedCardIdx(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inspectedCardIdx]);

  return (
    <LazyMotion features={domAnimation}>
      <div className="relative min-h-screen overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:rounded-full focus:bg-[#F0A818] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#070709]"
        >
          Skip to main content
        </a>
        {/* Live 3D WebGL Stage (disabled cleanly under prefers-reduced-motion) */}
        {!reducedMotion && (
          <NlcWebGLStage
            world={world}
            paused={paused}
            scrollProgressRef={scrollProgressRef}
            scrollVelocityRef={scrollVelocityRef}
            galleryActiveIndex={galleryActiveIndex}
            onGalleryIndexChange={setGalleryActiveIndex}
            onGalleryCardSelect={setInspectedCardIdx}
            onReady={() => setWebglReady(true)}
            commandsRef={commandsRef}
          />
        )}

        {/* Subtle Architectural Grain Texture */}
        <div
          aria-hidden="true"
          className="nlc-grain pointer-events-none fixed inset-0 z-10 opacity-45"
        />

        {/* Circular Portal Overlay (Animation #4) */}
        <CircularPortal
          active={portalState.active}
          label={portalState.label}
          origin={portalState.origin}
          world={world}
          targetWorld={portalState.targetWorld}
        />

        {/* Minimal Floating Top Navigation */}
        <TopNav
          world={world}
          activeSection={activeSection}
          onNavigate={scrollToSection}
          onToggleWorld={handleToggleWorld}
          onReplayIntro={handleReplayIntro}
        />

        {/* Collapsible Animation Deck Control Pill */}
        <AnimationDeck
          world={world}
          particlePhase={particlePhase}
          paused={paused}
          onToggleWorld={handleToggleWorld}
          onTriggerPortal={() => {
            firePortal({ label: "CIRCULAR ARCH PORTAL" });
            commandsRef.current?.pulsePortalMask();
          }}
          onCycleParticles={handleCycleParticles}
          onTriggerDecode={() => setDecodeKey((k) => k + 1)}
          onReplayCamera={handleReplayIntro}
          onTogglePause={() => setPaused((p) => !p)}
        />

        <main id="main-content">
          {/* =========================================================
              BAND 1 — FULL-PAGE WELCOME LOGO STAGE (100svh)
              ========================================================= */}
          <section
            id="welcome"
            aria-label="NLC Welcome Stage"
            className="relative z-20 flex min-h-[100svh] flex-col justify-between px-4 sm:px-6 lg:px-10 pt-24 pb-7 pointer-events-none"
          >
            {/* Top-left subtle brand eyebrow */}
            <div className="mx-auto flex w-full max-w-[1440px] items-start justify-between gap-4">
              <div
                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.26em] backdrop-blur-md"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-glass)",
                  color: "var(--fg-secondary)",
                }}
              >
                <Sparkles
                  className="h-3 w-3"
                  style={{ color: "var(--accent-gold-text)" }}
                  aria-hidden="true"
                />
                <TextDecode
                  text="NARAYANA LOGISTICS & CONSTRUCTION"
                  triggerKey={decodeKey}
                  reducedMotion={reducedMotion}
                />
              </div>

              <div
                className="hidden sm:flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] backdrop-blur-md"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-glass)",
                  color: "var(--fg-muted)",
                }}
              >
                <span>Scroll to explore</span>
              </div>
            </div>

            {/* Crisp Full-Page Static Logo Fallback (for reduced-motion OR brief pre-WebGL paint) */}
            {(reducedMotion || !webglReady) && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 sm:p-14">
                <div className="relative flex w-full max-w-[1160px] flex-col items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={world === "dark" ? NLC_ASSETS.logoDark : NLC_ASSETS.logoLight}
                    alt="NLC Narayana Logistics & Construction full-page brand emblem"
                    className="max-h-[72svh] w-auto object-contain drop-shadow-[0_24px_60px_rgba(216,146,10,0.18)]"
                  />
                </div>
              </div>
            )}

            {/* Screen-reader semantic H1 + subtle luxury bottom welcome dock */}
            <div className="relative mx-auto flex w-full max-w-[1440px] flex-col lg:flex-row items-center lg:items-end justify-between gap-4 pb-10 lg:pb-0 pt-4">
              <div
                className="pointer-events-auto rounded-2xl border px-4 sm:px-5 py-3 backdrop-blur-xl text-center sm:text-left"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-glass)",
                }}
              >
                <h1 className="sr-only">
                  NLC — Narayana Logistics &amp; Construction
                </h1>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1">
                  <SplitText
                    text="NARAYANA"
                    as="span"
                    mode="chars"
                    stagger={0.03}
                    playOnMount
                    triggerKey={decodeKey}
                    reducedMotion={reducedMotion}
                    className="font-display text-sm sm:text-base font-bold tracking-[0.26em]"
                  />
                  <span
                    className="hidden sm:inline font-mono text-xs"
                    style={{ color: "var(--accent-gold-text)" }}
                    aria-hidden="true"
                  >
                    /
                  </span>
                  <span
                    className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em]"
                    style={{ color: "var(--accent-gold-text)" }}
                  >
                    <TextDecode
                      text="LOGISTICS & CONSTRUCTION"
                      triggerKey={decodeKey}
                      delayMs={180}
                      reducedMotion={reducedMotion}
                    />
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                  <Link
                    href="/logistics"
                    className="nlc-focus inline-flex items-center gap-2 rounded-full border border-[#4B8FD1]/55 bg-[#0B223A]/80 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#DCEBFA] transition-all hover:bg-[#164875] hover:border-[#7EB5EA]"
                  >
                    <Truck className="h-3.5 w-3.5 text-[#7EB5EA]" aria-hidden="true" />
                    <span>Logistics</span>
                  </Link>
                  <Link
                    href="/construction"
                    className="nlc-focus nlc-btn-gold inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em]"
                  >
                    <HardHat className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Construction</span>
                  </Link>
                </div>
              </div>

              {/* Scroll cue button centered symmetrically to avoid Motion Deck overlap */}
              <button
                type="button"
                onClick={() =>
                  scrollToSection("#divisions", "PORTAL · DIVISIONS")
                }
                className="nlc-focus pointer-events-auto flex flex-col items-center gap-1.5 rounded-full px-3 py-1 transition-opacity hover:opacity-100 opacity-85 lg:absolute lg:left-1/2 lg:bottom-0 lg:-translate-x-1/2"
                aria-label="Scroll to Logistics and Construction divisions"
              >
                <span
                  className="font-mono text-[9px] uppercase tracking-[0.28em]"
                  style={{ color: "var(--fg-muted)" }}
                >
                  Scroll to explore
                </span>
                <ChevronDown
                  className="h-4 w-4 animate-bounce"
                  style={{ color: "var(--accent-gold-text)" }}
                  aria-hidden="true"
                />
              </button>
            </div>
          </section>

          {/* Subtle transition spacer letting the 3D particle morph breathe */}
          <div aria-hidden="true" className="h-[18svh]" />

          {/* =========================================================
              BAND 2 — PARTICLE MORPH & DIVISION IMAGE REVEALS
              ========================================================= */}
          <DivisionRevealBand
            world={world}
            decodeKey={decodeKey}
            reducedMotion={reducedMotion}
            onLaunchPortal={scrollToSection}
          />

          {/* =========================================================
              BAND 3 — INTERACTIVE 3D CURVED GALLERY OVERLAY
              ========================================================= */}
          <CurvedGalleryOverlay
            world={world}
            activeIndex={galleryActiveIndex}
            decodeKey={decodeKey}
            reducedMotion={reducedMotion}
            onSelectIndex={(idx) => {
              setGalleryActiveIndex(idx);
              commandsRef.current?.rotateGalleryTo(idx);
            }}
            onInspectCard={setInspectedCardIdx}
          />
        </main>

        {/* =========================================================
            BAND 4 — CLEAN CORPORATE HORIZON FOOTER
            ========================================================= */}
        <AnimationIndexFooter
          world={world}
          onNavigate={scrollToSection}
          onBackToTop={() =>
            scrollToSection("#welcome", "PORTAL · WELCOME STAGE")
          }
        />

        {/* High-res Lightbox Modal for inspecting Curved Gallery cards */}
        <AnimatePresence>
          {inspectedCard && (
            <m.div
              role="dialog"
              aria-modal="true"
              aria-label={inspectedCard.title}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setInspectedCardIdx(null)}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 sm:p-8 backdrop-blur-xl"
            >
              <m.div
                initial={{ opacity: 0, scale: 0.92, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 12 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-5xl overflow-hidden rounded-3xl border p-4 sm:p-6 shadow-2xl"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--bg-elevated)",
                }}
              >
                <div className="mb-4 flex items-center justify-between gap-4">
                  <div>
                    <p
                      className="font-mono text-[10px] uppercase tracking-[0.26em]"
                      style={{ color: "var(--accent-gold-text)" }}
                    >
                      {inspectedCard.indexLabel} · {inspectedCard.title}
                    </p>
                    <p className="text-sm" style={{ color: "var(--fg-secondary)" }}>
                      {inspectedCard.subtitle}
                    </p>
                  </div>
                  <button
                    ref={closeLightboxBtnRef}
                    type="button"
                    onClick={() => setInspectedCardIdx(null)}
                    className="nlc-focus flex h-10 w-10 items-center justify-center rounded-full border transition-colors hover:border-[#D8920A]"
                    style={{ borderColor: "var(--border-subtle)" }}
                    aria-label="Close visual preview"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div
                  className="relative flex max-h-[72svh] items-center justify-center overflow-hidden rounded-2xl border p-4"
                  style={{
                    borderColor: "var(--border-subtle)",
                    backgroundColor:
                      inspectedCard.isEmblemCutout
                        ? world === "dark"
                          ? "#050507"
                          : "#F6F4EF"
                        : "#050507",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      world === "dark"
                        ? inspectedCard.srcDark
                        : inspectedCard.srcLight
                    }
                    alt={inspectedCard.alt}
                    className="max-h-[66svh] w-auto rounded-lg object-contain"
                  />
                </div>
              </m.div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </LazyMotion>
  );
}
