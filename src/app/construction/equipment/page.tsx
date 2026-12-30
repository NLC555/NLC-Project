import type { Metadata } from "next";
import { DivisionVideoHero } from "@/components/ui/DivisionVideoHero";
import { CONSTRUCTION_CONTACT, CONSTRUCTION_EQUIPMENT } from "@/lib/construction-config";

export const metadata: Metadata = {
  title: "Equipment — Heavy Machinery & Plant Showcase",
  description:
    "Explore NLC Construction machinery and site equipment showcase including excavators, loaders, cranes, and concrete pumps.",
};

export default function ConstructionEquipmentPage() {
  return (
    <>
      <DivisionVideoHero
        videoSrc={CONSTRUCTION_CONTACT.videoSrc}
        posterSrc={CONSTRUCTION_CONTACT.posterSrc}
        accentOverlay="construction"
        minHeightClass="min-h-[46svh]"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#F7CA63]">
          Machinery &amp; Plant
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-white">
          Construction Equipment Showcase
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#E2DACB]">
          Core earthmoving, lifting, material handling, and concreting machinery
          deployed across civil, structural, and infrastructure sites.
        </p>
      </DivisionVideoHero>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 grid grid-cols-1 sm:grid-cols-2 gap-6">
        {CONSTRUCTION_EQUIPMENT.map((eq) => (
          <article
            key={eq.id}
            className="overflow-hidden rounded-3xl border border-[#D8920A]/25 bg-[#110E09] flex flex-col"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#050507]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={eq.image}
                alt={eq.alt}
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <span className="absolute top-3 left-3 rounded-full border border-[#F0A818]/45 bg-black/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F7CA63] backdrop-blur-md">
                {eq.category}
              </span>
            </div>
            <div className="p-7 flex-1 flex flex-col justify-between">
              <div>
                <h2 className="font-display text-2xl font-semibold text-white">
                  {eq.name}
                </h2>
                <p className="mt-2 text-sm text-[#C7BFAF]">{eq.usage}</p>
              </div>
              <p className="mt-4 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-[#E2DACB]">
                {eq.spec}
              </p>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
