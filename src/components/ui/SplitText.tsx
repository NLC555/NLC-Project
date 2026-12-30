"use client";

import React, { useRef } from "react";
import { m, useInView } from "framer-motion";

interface SplitTextProps {
  text: string;
  mode?: "chars" | "words";
  className?: string;
  delay?: number;
  stagger?: number;
  triggerKey?: number;
  reducedMotion?: boolean;
  playOnMount?: boolean;
  as?: "h1" | "h2" | "h3" | "p" | "span";
}

export function SplitText({
  text,
  mode = "words",
  className = "",
  delay = 0,
  stagger = 0.04,
  triggerKey = 0,
  reducedMotion = false,
  playOnMount = false,
  as = "h2",
}: SplitTextProps) {
  const Tag = as;
  const containerRef = useRef<HTMLElement | null>(null);
  // Observe the outer container (not the clipped/translated inner unit)
  const isInView = useInView(containerRef, { once: true, amount: "some" });
  const shouldShow = playOnMount || isInView;

  if (reducedMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  const units = mode === "chars" ? Array.from(text) : text.split(" ");

  return (
    <Tag
      ref={containerRef as React.RefObject<never>}
      className={className}
      aria-label={text}
      key={`${triggerKey}-${text}`}
    >
      <span aria-hidden="true" className="inline-flex flex-wrap justify-inherit gap-x-[0.26em]">
        {units.map((unit, i) => {
          const display = mode === "chars" && unit === " " ? "\u00A0" : unit;
          return (
            <span
              key={`${i}-${unit}`}
              className="nlc-split-mask"
              style={mode === "chars" ? { marginRight: "-0.26em" } : undefined}
            >
              <m.span
                className="inline-block will-change-transform"
                initial={{ y: "108%", opacity: 0, rotateX: 35 }}
                animate={
                  shouldShow
                    ? { y: "0%", opacity: 1, rotateX: 0 }
                    : { y: "108%", opacity: 0, rotateX: 35 }
                }
                transition={{
                  duration: 0.72,
                  delay: delay + i * stagger,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {display}
              </m.span>
            </span>
          );
        })}
      </span>
    </Tag>
  );
}
