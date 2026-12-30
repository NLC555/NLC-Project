"use client";

import React from "react";
import { AnimatePresence, m } from "framer-motion";
import type { WorldMode } from "@/lib/nlc-constants";

interface CircularPortalProps {
  active: boolean;
  label?: string;
  origin?: { x: number; y: number };
  world: WorldMode;
  targetWorld?: WorldMode;
}

/**
 * Animation #4: Circular Portal Transition
 * Expanding golden-arch radial iris mask used on welcome reveal,
 * Dark/Light world switch, and division jump actions.
 */
export function CircularPortal({
  active,
  label,
  origin = { x: 50, y: 50 },
  world,
  targetWorld,
}: CircularPortalProps) {
  const fillColor =
    (targetWorld ?? world) === "dark" ? "#050507" : "#F6F4EF";
  const ringColor =
    (targetWorld ?? world) === "dark" ? "#F0A818" : "#9A5E00";

  return (
    <AnimatePresence>
      {active && (
        <m.div
          key="nlc-circular-portal"
          className="fixed inset-0 z-[90] pointer-events-none flex items-center justify-center overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Expanding radial curtain echoing the NLC golden arch */}
          <m.div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at ${origin.x}% ${origin.y}%, transparent 0%, ${fillColor} 38%)`,
            }}
            initial={{
              clipPath: `circle(0% at ${origin.x}% ${origin.y}%)`,
              opacity: 0.96,
            }}
            animate={{
              clipPath: [
                `circle(0% at ${origin.x}% ${origin.y}%)`,
                `circle(150% at ${origin.x}% ${origin.y}%)`,
              ],
              opacity: [0.95, 0.85, 0],
            }}
            transition={{
              duration: 1.08,
              ease: [0.65, 0, 0.35, 1],
              times: [0, 0.72, 1],
            }}
          />

          {/* Glowing golden portal arch ring */}
          <m.div
            className="absolute rounded-full"
            style={{
              left: `${origin.x}%`,
              top: `${origin.y}%`,
              width: "12vmax",
              height: "12vmax",
              x: "-50%",
              y: "-50%",
              border: `2px solid ${ringColor}`,
              boxShadow: `0 0 60px ${ringColor}, inset 0 0 40px rgba(240,168,24,0.35)`,
            }}
            initial={{ scale: 0.15, opacity: 1 }}
            animate={{ scale: 22, opacity: 0 }}
            transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Secondary dashed industrial reticle ring */}
          <m.div
            className="absolute rounded-full"
            style={{
              left: `${origin.x}%`,
              top: `${origin.y}%`,
              width: "10vmax",
              height: "10vmax",
              x: "-50%",
              y: "-50%",
              border: `1px dashed ${ringColor}`,
            }}
            initial={{ scale: 0.25, opacity: 0.85, rotate: 0 }}
            animate={{ scale: 18, opacity: 0, rotate: 95 }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          />

          {label && (
            <m.span
              className="relative z-10 font-mono text-[11px] uppercase tracking-[0.42em] px-4 py-1.5 rounded-full backdrop-blur-md"
              style={{
                color: ringColor,
                border: `1px solid ${ringColor}66`,
                backgroundColor:
                  (targetWorld ?? world) === "dark"
                    ? "rgba(5,5,7,0.72)"
                    : "rgba(246,244,239,0.82)",
              }}
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: [0, 1, 0], scale: [0.92, 1, 1.06] }}
              transition={{ duration: 0.88, ease: [0.22, 1, 0.36, 1] }}
            >
              {label}
            </m.span>
          )}
        </m.div>
      )}
    </AnimatePresence>
  );
}
