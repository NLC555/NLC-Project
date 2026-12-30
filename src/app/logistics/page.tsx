import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  MessageCircle,
  Phone,
  Truck,
} from "lucide-react";
import { DivisionVideoHero } from "@/components/ui/DivisionVideoHero";
import {
  COVERAGE_REGIONS,
  LOGISTICS_CONTACT,
  LOGISTICS_SERVICES,
  buildWhatsAppUrl,
} from "@/lib/logistics-config";

export const metadata: Metadata = {
  title: "Home — Freight, Transportation & Fleet Operations",
  description:
    "What NLC Logistics moves and where: full truckload, part load, container transport, bulk material, equipment movement, and warehousing with instant quotes.",
};

export default function LogisticsHomePage() {
  const waHref = buildWhatsAppUrl("Hello NLC Logistics, I need a transport quote.");

  return (
    <>
      {/* Logistics Video Background Hero */}
      <DivisionVideoHero
        videoSrc={LOGISTICS_CONTACT.videoSrc}
        posterSrc={LOGISTICS_CONTACT.posterSrc}
        accentOverlay="logistics"
      >
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#4B8FD1]/45 bg-[#0B223A]/75 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.26em] text-[#9CC7F5] backdrop-blur-md">
            <Truck className="h-3.5 w-3.5" aria-hidden="true" />
            NLC Logistics Division
          </p>

          <h1 className="mt-5 font-display text-[clamp(2.4rem,5.4vw,4.8rem)] font-bold leading-[1.02] tracking-[-0.03em] text-white">
            Freight, Fleet &amp; Reliable Cargo Movement.
          </h1>

          <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[#D0D7E2]">
            Full truckload, part load, containerized freight, bulk material
            hauling, heavy equipment movement, and warehousing support tailored
            for industrial and commercial supply chains.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/logistics/quote"
              className="nlc-focus nlc-btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
            >
              <span>Get a Quote</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={LOGISTICS_CONTACT.phoneHref}
              className="nlc-focus inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/45 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-md hover:border-[#4B8FD1]"
            >
              <Phone className="h-4 w-4 text-[#7EB5EA]" aria-hidden="true" />
              <span>{LOGISTICS_CONTACT.phoneDisplay}</span>
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="nlc-focus inline-flex items-center gap-2 rounded-full bg-[#1B7F4B] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#176b40]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </DivisionVideoHero>

      {/* What We Move — Services Snapshot */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#7EB5EA]">
              What We Move
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em]">
              Core Logistics Capabilities
            </h2>
          </div>
          <Link
            href="/logistics/services"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F0A818] hover:underline"
          >
            View All Services <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {LOGISTICS_SERVICES.map((svc, idx) => (
            <Link
              key={svc.slug}
              href={`/logistics/services#${svc.slug}`}
              className="group rounded-2xl border border-[#4B8FD1]/25 bg-[#090F18] p-6 transition-all hover:border-[#F0A818]/60 hover:-translate-y-0.5"
            >
              <span className="font-mono text-xs text-[#7EB5EA]">
                0{idx + 1}
              </span>
              <h3 className="mt-3 font-display text-xl font-semibold text-white group-hover:text-[#F0A818] transition-colors">
                {svc.title}
              </h3>
              <p className="mt-2 text-sm text-[#B7B3AA] leading-relaxed">
                {svc.summary}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Fleet & Operations Gallery */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pb-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#7EB5EA]">
              Active Fleet Visuals
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em]">
              Fleet &amp; Operations Gallery
            </h2>
          </div>
          <Link
            href="/logistics/fleet"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F0A818] hover:underline"
          >
            View Full Fleet <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <figure className="overflow-hidden rounded-3xl border border-[#4B8FD1]/25 bg-[#090F18]">
            <div className="relative aspect-[16/9] overflow-hidden bg-[#050507]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logistics-truck.jpg"
                alt="Multi-axle Tata goods carrier truck with All India Permit loaded under blue tarpaulin on an open multi-lane highway"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <span className="absolute top-3 left-3 rounded-full border border-[#4B8FD1]/45 bg-black/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#9CC7F5] backdrop-blur-md">
                Long-Haul FTL
              </span>
            </div>
            <figcaption className="p-5">
              <p className="font-display text-xl font-semibold text-white">
                Multi-Axle Highway Freight
              </p>
              <p className="mt-1 text-sm text-[#B7B3AA]">
                Tarpaulin-secured Tata goods carrier operating on inter-state All-India Permit corridors.
              </p>
            </figcaption>
          </figure>

          <figure className="overflow-hidden rounded-3xl border border-[#4B8FD1]/25 bg-[#090F18]">
            <div className="relative aspect-[16/9] overflow-hidden bg-[#050507]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logistics-pickup.jpg"
                alt="White Mahindra Bolero Pickup light commercial utility truck parked outside a logistics warehouse bay"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <span className="absolute top-3 left-3 rounded-full border border-[#4B8FD1]/45 bg-black/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#9CC7F5] backdrop-blur-md">
                Warehouse &amp; LCV
              </span>
            </div>
            <figcaption className="p-5">
              <p className="font-display text-xl font-semibold text-white">
                Regional Pickup Dispatch
              </p>
              <p className="mt-1 text-sm text-[#B7B3AA]">
                Light commercial Mahindra Bolero Pickup supporting hub staging, PTL lots, and local deliveries.
              </p>
            </figcaption>
          </figure>

          <figure className="overflow-hidden rounded-3xl border border-[#4B8FD1]/25 bg-[#090F18]">
            <div className="relative aspect-[16/9] overflow-hidden bg-[#050507]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logistics-container.jpg"
                alt="White Indian semi-truck hauling a steel-blue 40-foot shipping container along a multi-lane expressway"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <span className="absolute top-3 left-3 rounded-full border border-[#4B8FD1]/45 bg-black/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#9CC7F5] backdrop-blur-md">
                Container Haulage
              </span>
            </div>
            <figcaption className="p-5">
              <p className="font-display text-xl font-semibold text-white">
                Intermodal Container Trailer
              </p>
              <p className="mt-1 text-sm text-[#B7B3AA]">
                Sealed 20 ft and 40 ft container movement connecting factories, ICDs, and major port corridors.
              </p>
            </figcaption>
          </figure>

          <figure className="overflow-hidden rounded-3xl border border-[#4B8FD1]/25 bg-[#090F18]">
            <div className="relative aspect-[16/9] overflow-hidden bg-[#050507]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logistics-closed-body.jpg"
                alt="White closed-body box cargo truck staged at a modern industrial warehouse loading bay"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <span className="absolute top-3 left-3 rounded-full border border-[#4B8FD1]/45 bg-black/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#9CC7F5] backdrop-blur-md">
                Enclosed Cargo
              </span>
            </div>
            <figcaption className="p-5">
              <p className="font-display text-xl font-semibold text-white">
                Closed-Body Box Carrier
              </p>
              <p className="mt-1 text-sm text-[#B7B3AA]">
                Weather-protected enclosed transport designed for palletized, boxed, and multi-stop commercial cargo.
              </p>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Where We Move & Quick Actions */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-3xl border border-[#4B8FD1]/25 bg-[#090F18] p-7">
            <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[#7EB5EA]">
              <MapPin className="h-3.5 w-3.5" /> Where We Operate
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold">
              Coverage &amp; Regular Corridors
            </h2>
            <div className="mt-6 space-y-3">
              {COVERAGE_REGIONS.map((r) => (
                <div
                  key={r.zone}
                  className="rounded-xl border border-white/10 bg-white/5 p-4"
                >
                  <p className="font-medium text-white">{r.zone}</p>
                  <p className="mt-1 text-xs text-[#9AA4B2]">{r.cities}</p>
                </div>
              ))}
            </div>
            <Link
              href="/logistics/coverage"
              className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#F0A818] hover:underline"
            >
              Explore Coverage &amp; Routes <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="lg:col-span-5 rounded-3xl border border-[#D8920A]/35 bg-[#0E0B07] p-7 flex flex-col justify-between">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[#F0A818]">
                <Truck className="h-3.5 w-3.5" /> Quick Actions
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold">
                Request Rates or Speak With Dispatch
              </h2>
              <p className="mt-3 text-sm text-[#C7BFAF]">
                Submit your pickup, drop, material, weight, and vehicle type for
                a fast freight quote, or connect directly with our dispatch desk.
              </p>
            </div>
            <div className="mt-8 flex flex-col gap-3">
              <Link
                href="/logistics/fleet"
                className="inline-flex items-center justify-between rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:border-[#F0A818]"
              >
                <span>Browse Fleet &amp; Load Capacities</span>
                <ArrowRight className="h-4 w-4 text-[#F0A818]" />
              </Link>
              <Link
                href="/logistics/contact"
                className="inline-flex items-center justify-between rounded-xl border border-[#4B8FD1]/40 bg-[#164875]/30 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#164875]/50"
              >
                <span>Contact Dispatch Desk</span>
                <ArrowRight className="h-4 w-4 text-[#7EB5EA]" />
              </Link>
              <Link
                href="/logistics/quote"
                className="nlc-btn-gold inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
              >
                <span>Get a Quote Now</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
