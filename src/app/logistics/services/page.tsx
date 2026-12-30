import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { DivisionVideoHero } from "@/components/ui/DivisionVideoHero";
import { LOGISTICS_CONTACT, LOGISTICS_SERVICES } from "@/lib/logistics-config";

export const metadata: Metadata = {
  title: "Services — FTL, PTL, Container, Bulk & Warehousing",
  description:
    "NLC Logistics services: full truckload (FTL), part load (PTL), container transport, bulk material hauling, heavy equipment movement, and warehousing.",
};

export default function LogisticsServicesPage() {
  return (
    <>
      <DivisionVideoHero
        videoSrc={LOGISTICS_CONTACT.videoSrc}
        posterSrc={LOGISTICS_CONTACT.posterSrc}
        accentOverlay="logistics"
        minHeightClass="min-h-[50svh]"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#9CC7F5]">
          Logistics Services
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-[-0.025em] text-white">
          Freight &amp; Supply Chain Services
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#D0D7E2]">
          End-to-end commercial transport, container haulage, bulk cargo, and
          warehousing solutions. Request a tailored quote directly for any service below.
        </p>
      </DivisionVideoHero>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 space-y-6">
        {LOGISTICS_SERVICES.map((svc, idx) => (
          <article
            key={svc.slug}
            id={svc.slug}
            className="scroll-mt-28 rounded-3xl border border-[#4B8FD1]/25 bg-[#090F18] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-xs text-[#7EB5EA]">0{idx + 1}</span>
              </div>
              <h2 className="mt-3 font-display text-2xl sm:text-3xl font-semibold text-white">
                {svc.title}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#B7B3AA] leading-relaxed">
                {svc.summary}
              </p>
              <p className="mt-3 text-xs text-[#848078]">
                <strong className="text-[#C7CDD6]">Typical use:</strong> {svc.typicalUse}
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between gap-5">
              <ul className="space-y-2">
                {svc.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-sm text-[#D0D7E2]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4B8FD1]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={`/logistics/quote?service=${encodeURIComponent(svc.shortTitle)}`}
                className="nlc-focus nlc-btn-gold inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
              >
                <span>Quote for {svc.shortTitle}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
