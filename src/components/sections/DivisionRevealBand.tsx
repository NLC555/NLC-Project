"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Compass, HardHat, Truck } from "lucide-react";
import { NLC_ASSETS, type WorldMode } from "@/lib/nlc-constants";
import { SplitText } from "@/components/ui/SplitText";
import { TextDecode } from "@/components/ui/TextDecode";

gsap.registerPlugin(ScrollTrigger);

interface DivisionRevealBandProps {
  world: WorldMode;
  decodeKey: number;
  reducedMotion: boolean;
  onLaunchPortal: (target: string, label: string) => void;
}

export function DivisionRevealBand({
  world,
  decodeKey,
  reducedMotion,
  onLaunchPortal,
}: DivisionRevealBandProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const revealFrames = gsap.utils.toArray<HTMLElement>(".nlc-scroll-reveal");
      revealFrames.forEach((frame) => {
        const img = frame.querySelector("img");
        gsap.fromTo(
          frame,
          { clipPath: "inset(14% 8% 14% 8% round 28px)", opacity: 0.72 },
          {
            clipPath: "inset(0% 0% 0% 0% round 20px)",
            opacity: 1,
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: frame,
              start: "top 86%",
              end: "top 28%",
              scrub: 0.85,
            },
          }
        );
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.18, yPercent: -5 },
            {
              scale: 1.0,
              yPercent: 5,
              ease: "none",
              scrollTrigger: {
                trigger: frame,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            }
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="divisions"
      className="relative z-20 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-24 sm:py-36"
    >
      {/* Narrative Bridge Headline over the Particle Morphing Corridor */}
      <div className="mb-20 sm:mb-28 max-w-4xl">
        <div
          className="mb-4 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.26em] backdrop-blur-md"
          style={{
            borderColor: "var(--border-strong)",
            backgroundColor: "var(--bg-glass)",
            color: "var(--accent-gold-text)",
          }}
        >
          <Compass className="h-3 w-3" aria-hidden="true" />
          <TextDecode
            text="TWO INTEGRATED DIVISIONS"
            triggerKey={decodeKey}
            reducedMotion={reducedMotion}
          />
        </div>

        <SplitText
          text="One Unified Brand. Two Specialized Divisions."
          mode="words"
          triggerKey={decodeKey}
          reducedMotion={reducedMotion}
          className="font-display text-[clamp(2.1rem,5.2vw,4.5rem)] font-semibold leading-[1.03] tracking-[-0.03em]"
        />

        <p
          className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed"
          style={{ color: "var(--fg-secondary)" }}
        >
          Narayana Logistics &amp; Construction brings freight transportation and
          civil engineering together under one roof—delivering reliable cargo
          movement and industrial infrastructure at scale.
        </p>
      </div>

      {/* Division 01: LOGISTICS (Scroll-driven Clip-Path Image Reveal) */}
      <div
        id="logistics"
        data-division="logistics"
        className="mb-24 sm:mb-36 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
      >
        <div className="lg:col-span-7 space-y-4">
          <div
            className="nlc-scroll-reveal relative aspect-[16/9] w-full overflow-hidden rounded-[20px] border shadow-2xl"
            style={{
              borderColor: "var(--division-border)",
              backgroundColor: "var(--bg-surface)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={NLC_ASSETS.logisticsTruck}
              alt="Multi-axle Tata goods carrier truck with All India Permit loaded under blue tarpaulin on an open multi-lane highway"
              className="h-full w-full object-cover will-change-transform"
              loading="lazy"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  world === "dark"
                    ? "linear-gradient(180deg, transparent 52%, rgba(5,5,7,0.78) 100%)"
                    : "linear-gradient(180deg, transparent 58%, rgba(17,18,20,0.48) 100%)",
              }}
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
              <span className="rounded-full border border-[#4B8FD1]/50 bg-[#050507]/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-[#9CC7F5] backdrop-blur-md">
                LOGISTICS DIVISION · HIGHWAY FREIGHT
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            <figure
              className="relative aspect-[16/10] overflow-hidden rounded-2xl border"
              style={{
                borderColor: "var(--division-border)",
                backgroundColor: "var(--bg-surface)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={NLC_ASSETS.logisticsPickup}
                alt="White Mahindra Bolero Pickup light commercial utility truck outside a logistics warehouse bay"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-2.5 py-1.5 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.12em] text-[#DCEBFA]">
                Regional Pickup
              </figcaption>
            </figure>

            <figure
              className="relative aspect-[16/10] overflow-hidden rounded-2xl border"
              style={{
                borderColor: "var(--division-border)",
                backgroundColor: "var(--bg-surface)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={NLC_ASSETS.logisticsContainer}
                alt="Heavy-duty container trailer hauling a 40-foot blue shipping container on an expressway"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-2.5 py-1.5 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.12em] text-[#DCEBFA]">
                Container Trailer
              </figcaption>
            </figure>

            <figure
              className="relative aspect-[16/10] overflow-hidden rounded-2xl border"
              style={{
                borderColor: "var(--division-border)",
                backgroundColor: "var(--bg-surface)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={NLC_ASSETS.logisticsClosedBody}
                alt="White closed-body box cargo truck staged at a modern warehouse loading bay"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-2.5 py-1.5 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.12em] text-[#DCEBFA]">
                Closed-Body Cargo
              </figcaption>
            </figure>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div
            className="rounded-3xl border p-6 sm:p-8 backdrop-blur-xl"
            style={{
              backgroundColor: "var(--bg-glass)",
              borderColor: "var(--division-border)",
            }}
          >
            <div className="mb-4 flex items-center gap-3">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl border"
                style={{
                  borderColor: "var(--division-border)",
                  backgroundColor: "var(--division-glow)",
                  color: "var(--accent-logistics)",
                }}
              >
                <Truck className="h-5 w-5" aria-hidden="true" />
              </span>
              <span
                className="font-mono text-[11px] uppercase tracking-[0.24em]"
                style={{ color: "var(--accent-logistics)" }}
              >
                <TextDecode
                  text="DIVISION 01 · LOGISTICS"
                  triggerKey={decodeKey}
                  reducedMotion={reducedMotion}
                />
              </span>
            </div>

            <SplitText
              text="Transportation, Freight & Fleet Operations"
              as="h3"
              mode="words"
              triggerKey={decodeKey}
              reducedMotion={reducedMotion}
              className="font-display text-2xl sm:text-3xl font-semibold leading-tight tracking-[-0.02em]"
            />

            <p
              className="mt-4 text-sm sm:text-base leading-relaxed"
              style={{ color: "var(--fg-secondary)" }}
            >
              End-to-end commercial freight movement including full truckload,
              part load, container haulage, bulk material transport, heavy
              equipment shifting, and warehousing support.
            </p>

            <Link
              href="/logistics"
              className="nlc-focus mt-6 inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition-all duration-300 hover:translate-x-0.5 hover:bg-[#164875]/25"
              style={{
                borderColor: "var(--division-border)",
                color: "var(--accent-logistics)",
              }}
            >
              <span>Explore Logistics Division</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Division 02: CONSTRUCTION (Scroll-driven Clip-Path Image Reveal) */}
      <div
        id="construction"
        data-division="construction"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
      >
        <div className="order-2 lg:order-1 lg:col-span-5">
          <div
            className="rounded-3xl border p-6 sm:p-8 backdrop-blur-xl"
            style={{
              backgroundColor: "var(--bg-glass)",
              borderColor: "var(--division-border)",
            }}
          >
            <div className="mb-4 flex items-center gap-3">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl border"
                style={{
                  borderColor: "var(--division-border)",
                  backgroundColor: "var(--division-glow)",
                  color: "var(--accent-construction)",
                }}
              >
                <HardHat className="h-5 w-5" aria-hidden="true" />
              </span>
              <span
                className="font-mono text-[11px] uppercase tracking-[0.24em]"
                style={{ color: "var(--accent-construction)" }}
              >
                <TextDecode
                  text="DIVISION 02 · CONSTRUCTION"
                  triggerKey={decodeKey}
                  reducedMotion={reducedMotion}
                />
              </span>
            </div>

            <SplitText
              text="Construction, Infrastructure & Engineering"
              as="h3"
              mode="words"
              triggerKey={decodeKey}
              reducedMotion={reducedMotion}
              className="font-display text-2xl sm:text-3xl font-semibold leading-tight tracking-[-0.02em]"
            />

            <p
              className="mt-4 text-sm sm:text-base leading-relaxed"
              style={{ color: "var(--fg-secondary)" }}
            >
              Comprehensive civil and structural execution across commercial
              buildings, industrial facilities, flyovers, earthworks, and
              turnkey project contracting.
            </p>

            <Link
              href="/construction"
              className="nlc-focus mt-6 inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition-all duration-300 hover:translate-x-0.5 hover:bg-[#D8920A]/15"
              style={{
                borderColor: "var(--division-border)",
                color: "var(--accent-construction)",
              }}
            >
              <span>Explore Construction Division</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-7 space-y-4">
          <div
            className="nlc-scroll-reveal relative aspect-[16/9] w-full overflow-hidden rounded-[20px] border shadow-2xl"
            style={{
              borderColor: "var(--division-border)",
              backgroundColor: "var(--bg-surface)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={NLC_ASSETS.constructionInfrastructure}
              alt="Elevated flyover bridge and highway civil infrastructure project at golden hour with tower cranes, boom pump, concrete mixers, dump truck, and bulldozer"
              className="h-full w-full object-cover will-change-transform"
              loading="lazy"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  world === "dark"
                    ? "linear-gradient(180deg, transparent 48%, rgba(5,5,7,0.78) 100%)"
                    : "linear-gradient(180deg, transparent 56%, rgba(17,18,20,0.42) 100%)",
              }}
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
              <span className="rounded-full border border-[#F0A818]/55 bg-[#050507]/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F7CA63] backdrop-blur-md">
                CONSTRUCTION DIVISION · CIVIL WORKS
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <figure
              className="relative aspect-[16/9] overflow-hidden rounded-2xl border"
              style={{
                borderColor: "var(--division-border)",
                backgroundColor: "var(--bg-surface)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={NLC_ASSETS.constructionBuilding}
                alt="Multi-story reinforced concrete building construction site with tower crane, rebar columns, and crew"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F9DF9B]">
                Structural Building
              </figcaption>
            </figure>

            <figure
              className="relative aspect-[16/9] overflow-hidden rounded-2xl border"
              style={{
                borderColor: "var(--division-border)",
                backgroundColor: "var(--bg-surface)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={NLC_ASSETS.constructionJcb}
                alt="Yellow JCB 3DX backhoe loader digging red earth along a road construction corridor"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F9DF9B]">
                Earthworks &amp; JCB
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
