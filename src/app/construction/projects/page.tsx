import type { Metadata } from "next";
import { DivisionVideoHero } from "@/components/ui/DivisionVideoHero";
import { CONSTRUCTION_CONTACT, CONSTRUCTION_PROJECTS } from "@/lib/construction-config";

export const metadata: Metadata = {
  title: "Projects — Completed & Ongoing Portfolio",
  description:
    "View NLC Construction completed and ongoing infrastructure and building project portfolio.",
};

export default function ConstructionProjectsPage() {
  return (
    <>
      <DivisionVideoHero
        videoSrc={CONSTRUCTION_CONTACT.videoSrc}
        posterSrc={CONSTRUCTION_CONTACT.posterSrc}
        accentOverlay="construction"
        minHeightClass="min-h-[46svh]"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#F7CA63]">
          Project Portfolio
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-white">
          Completed &amp; Ongoing Projects
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#E2DACB]">
          Representative portfolio showcasing structural building works, elevated
          civil infrastructure, and bulk earthmoving execution.
        </p>
      </DivisionVideoHero>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CONSTRUCTION_PROJECTS.map((p) => (
          <article
            key={p.id}
            className="overflow-hidden rounded-3xl border border-[#D8920A]/25 bg-[#110E09]"
          >
            <div className="relative aspect-[16/9]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.image}
                alt={p.title}
                className="h-full w-full object-cover"
              />
              <span className="absolute top-3 left-3 rounded-full border border-[#F0A818]/50 bg-black/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F7CA63]">
                {p.status}
              </span>
            </div>
            <div className="p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F0A818]">
                {p.sector}
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-white">
                {p.title}
              </h2>
              <p className="mt-2 text-sm text-[#C7BFAF]">{p.summary}</p>
              <p className="mt-3 text-xs text-[#9E9789]">{p.location}</p>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
