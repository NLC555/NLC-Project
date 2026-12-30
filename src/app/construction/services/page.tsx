import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { DivisionVideoHero } from "@/components/ui/DivisionVideoHero";
import { CONSTRUCTION_CONTACT, CONSTRUCTION_SERVICES } from "@/lib/construction-config";

export const metadata: Metadata = {
  title: "Services — Civil, Structural & Industrial Works",
  description:
    "Explore NLC Construction disciplines: civil & structural works, commercial & industrial buildings, infrastructure, and project contracting.",
};

export default function ConstructionServicesPage() {
  return (
    <>
      <DivisionVideoHero
        videoSrc={CONSTRUCTION_CONTACT.videoSrc}
        posterSrc={CONSTRUCTION_CONTACT.posterSrc}
        accentOverlay="construction"
        minHeightClass="min-h-[48svh]"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#F7CA63]">
          Construction Services
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-white">
          Engineering &amp; Execution Scope
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#E2DACB]">
          Comprehensive civil, structural, industrial building, and project
          management capabilities tailored to project scale and timelines.
        </p>
      </DivisionVideoHero>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 space-y-6">
        {CONSTRUCTION_SERVICES.map((svc, idx) => (
          <article
            key={svc.slug}
            className="rounded-3xl border border-[#D8920A]/25 bg-[#110E09] p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <div className="lg:col-span-7">
              <span className="font-mono text-xs text-[#F0A818]">0{idx + 1}</span>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-white">
                {svc.title}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#C7BFAF]">{svc.summary}</p>
            </div>
            <div className="lg:col-span-5 flex flex-col gap-4">
              <ul className="space-y-2">
                {svc.scope.map((s) => (
                  <li key={s} className="flex items-start gap-2 text-sm text-[#E2DACB]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F0A818]" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={`/construction/quote?service=${encodeURIComponent(svc.title)}`}
                className="nlc-btn-gold inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
              >
                Request Consultation <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
