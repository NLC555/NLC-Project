import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, Route } from "lucide-react";
import { DivisionVideoHero } from "@/components/ui/DivisionVideoHero";
import {
  COVERAGE_REGIONS,
  LOGISTICS_CONTACT,
  LOGISTICS_ROUTES_LIST,
} from "@/lib/logistics-config";

export const metadata: Metadata = {
  title: "Coverage — Cities, States & Regular Routes Served",
  description:
    "Check cities, states, port corridors, and regular freight routes served by NLC Logistics.",
};

export default function LogisticsCoveragePage() {
  return (
    <>
      <DivisionVideoHero
        videoSrc={LOGISTICS_CONTACT.videoSrc}
        posterSrc={LOGISTICS_CONTACT.posterSrc}
        accentOverlay="logistics"
        minHeightClass="min-h-[48svh]"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#9CC7F5]">
          Service Coverage
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-[-0.025em] text-white">
          Cities, States &amp; Regular Routes
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#D0D7E2]">
          Connecting manufacturing hubs, commercial warehouses, industrial estates,
          and port corridors across scheduled and on-demand freight routes.
        </p>
      </DivisionVideoHero>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="inline-flex items-center gap-2 font-display text-2xl font-semibold text-white">
            <MapPin className="h-5 w-5 text-[#4B8FD1]" /> Regions &amp; Hubs
          </h2>
          {COVERAGE_REGIONS.map((r) => (
            <div
              key={r.zone}
              className="rounded-2xl border border-[#4B8FD1]/25 bg-[#090F18] p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-xl font-semibold text-white">
                  {r.zone}
                </h3>
                <span className="rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9CC7F5]">
                  {r.frequency}
                </span>
              </div>
              <p className="mt-2 text-sm text-[#B7B3AA]">{r.cities}</p>
            </div>
          ))}
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-[#D8920A]/30 bg-[#0E0B07] p-7">
          <h2 className="inline-flex items-center gap-2 font-display text-2xl font-semibold text-white">
            <Route className="h-5 w-5 text-[#F0A818]" /> Regular Routes
          </h2>
          <ul className="mt-5 space-y-3">
            {LOGISTICS_ROUTES_LIST.map((route) => (
              <li
                key={route}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-[#D8D1C4]"
              >
                {route}
              </li>
            ))}
          </ul>
          <Link
            href="/logistics/quote"
            className="nlc-btn-gold mt-7 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
          >
            <span>Request a Route Quote</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </>
  );
}
