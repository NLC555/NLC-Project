import Link from "next/link";
import { ArrowLeft, HardHat, Truck } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#050507] text-[#F4F1EA] flex items-center justify-center px-4 py-20">
      <div className="max-w-xl w-full rounded-3xl border border-[#D8920A]/30 bg-[#0A0A0D] p-8 sm:p-10 text-center shadow-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#F0A818]">
          Error 404 · Page Not Found
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-white">
          This route does not exist.
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#B7B3AA] leading-relaxed">
          The page you requested may have been moved or removed. Choose a
          destination below to continue exploring Narayana Logistics &amp;
          Construction.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="nlc-focus nlc-btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Home</span>
          </Link>
          <Link
            href="/logistics"
            className="nlc-focus inline-flex items-center gap-2 rounded-full border border-[#4B8FD1]/45 bg-[#0B223A]/60 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#DCEBFA] hover:border-[#F0A818]"
          >
            <Truck className="h-4 w-4 text-[#7EB5EA]" aria-hidden="true" />
            <span>Logistics</span>
          </Link>
          <Link
            href="/construction"
            className="nlc-focus inline-flex items-center gap-2 rounded-full border border-[#D8920A]/45 bg-[#1C1407]/70 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F9DF9B] hover:border-[#F0A818]"
          >
            <HardHat className="h-4 w-4 text-[#F0A818]" aria-hidden="true" />
            <span>Construction</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
