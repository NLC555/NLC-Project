"use client";

import React, { useEffect, useRef, useState } from "react";

const GLYPHS = "NARAYANALC0123456789#/\\&—*+=■";

interface TextDecodeProps {
  text: string;
  className?: string;
  triggerKey?: number;
  speedMs?: number;
  playOnView?: boolean;
  delayMs?: number;
  reducedMotion?: boolean;
}

export function TextDecode({
  text,
  className = "",
  triggerKey = 0,
  speedMs = 26,
  playOnView = true,
  delayMs = 0,
  reducedMotion = false,
}: TextDecodeProps) {
  const [output, setOutput] = useState(text);
  const elRef = useRef<HTMLSpanElement | null>(null);
  const hasPlayedViewRef = useRef(false);
  const prevTextRef = useRef(text);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      setOutput(text);
      return;
    }

    const startDecode = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timerRef.current) window.clearTimeout(timerRef.current);

      const startAt = performance.now();
      const totalDuration = Math.max(420, text.length * speedMs * 1.45);

      const tick = (now: number) => {
        const elapsed = now - startAt;
        const progress = Math.min(1, elapsed / totalDuration);
        const revealCount = Math.floor(progress * text.length);

        let result = "";
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (ch === " " || ch === "—" || ch === "·" || ch === "-") {
            result += ch;
          } else if (i < revealCount) {
            result += ch;
          } else if (i < revealCount + 4) {
            const gIdx = Math.floor((elapsed * 0.04 + i * 7.3) % GLYPHS.length);
            result += GLYPHS[gIdx];
          } else {
            const gIdx = Math.floor((elapsed * 0.015 + i * 3.1) % GLYPHS.length);
            result += GLYPHS[gIdx];
          }
        }

        setOutput(result);
        if (progress < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          setOutput(text);
        }
      };

      timerRef.current = window.setTimeout(() => {
        rafRef.current = requestAnimationFrame(tick);
      }, delayMs);
    };

    const textChanged = prevTextRef.current !== text;
    prevTextRef.current = text;

    if (triggerKey > 0 || textChanged || !playOnView) {
      hasPlayedViewRef.current = true;
      startDecode();
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        if (timerRef.current) window.clearTimeout(timerRef.current);
      };
    }

    const node = elRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasPlayedViewRef.current) {
            hasPlayedViewRef.current = true;
            startDecode();
            observer.disconnect();
          }
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [text, triggerKey, speedMs, playOnView, delayMs, reducedMotion]);

  return (
    <span ref={elRef} className={className} aria-label={text}>
      <span aria-hidden="true">{output}</span>
    </span>
  );
}
