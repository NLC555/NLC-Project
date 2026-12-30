"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalRouteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-[#050507] text-[#F4F1EA] flex items-center justify-center px-4 py-20">
      <div className="max-w-xl w-full rounded-3xl border border-[#D8920A]/35 bg-[#0A0A0D] p-8 sm:p-10 text-center shadow-2xl">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D8920A]/45 bg-[#1C1407] text-[#F0A818]">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.26em] text-[#F0A818]">
          Unexpected Error
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
          Something went wrong.
        </h1>
        <p className="mt-3 text-sm text-[#B7B3AA] leading-relaxed">
          Please try reloading this page. If the issue persists, contact our
          dispatch desk directly at +91 87200 05255.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="nlc-focus nlc-btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="nlc-focus rounded-full border border-white/20 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F4F1EA] hover:border-[#F0A818]"
          >
            Return Home
          </Link>
        </div>
      </div>
    </main>
  );
}
