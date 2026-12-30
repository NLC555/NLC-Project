import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DivisionVideoHero } from "@/components/ui/DivisionVideoHero";
import { LOGISTICS_CONTACT, LOGISTICS_FLEET } from "@/lib/logistics-config";

export const metadata: Metadata = {
  title: "Fleet — Vehicle Types, Load Capacity & Body Dimensions",
  description:
    "Explore NLC Logistics vehicle types, load capacities, body dimensions, and fleet imagery for container, FTL, PTL, and heavy equipment transport.",
};

export default function LogisticsFleetPage() {
  return (
    <>
      <DivisionVideoHero
        videoSrc={LOGISTICS_CONTACT.videoSrc}
        posterSrc={LOGISTICS_CONTACT.posterSrc}
        accentOverlay="logistics"
        minHeightClass="min-h-[48svh]"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#9CC7F5]">
          Fleet &amp; Vehicles
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-[-0.025em] text-white">
          Vehicle Types &amp; Capacities
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#D0D7E2]">
          Explore our commercial freight vehicles covering full truckload,
          regional dispatch, intermodal container haulage, and enclosed cargo transport.
        </p>
      </DivisionVideoHero>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {LOGISTICS_FLEET.map((v) => (
            <article
              key={v.id}
              className="overflow-hidden rounded-3xl border border-[#4B8FD1]/25 bg-[#090F18] flex flex-col"
            >
              <div className="relative aspect-[16/9] bg-[#050507] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={v.image}
                  alt={v.alt}
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-3 left-3 rounded-full border border-[#4B8FD1]/45 bg-black/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#9CC7F5] backdrop-blur-md">
                  {v.category}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-white">
                    {v.type}
                  </h2>
                  <p className="mt-2 text-sm text-[#B7B3AA]">{v.notes}</p>
                  <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7EB5EA]">
                        Load Capacity
                      </dt>
                      <dd className="mt-1 text-white">{v.loadCapacity}</dd>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7EB5EA]">
                        Body Dimensions
                      </dt>
                      <dd className="mt-1 text-white">{v.bodyDimensions}</dd>
                    </div>
                  </dl>
                </div>
                <Link
                  href={`/logistics/quote?service=${encodeURIComponent(v.type)}`}
                  className="inline-flex w-fit items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#F0A818] hover:underline"
                >
                  Request This Vehicle <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
