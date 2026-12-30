import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, HardHat, MessageCircle, Phone } from "lucide-react";
import { DivisionVideoHero } from "@/components/ui/DivisionVideoHero";
import {
  CONSTRUCTION_CONTACT,
  CONSTRUCTION_SERVICES,
  buildConstructionWhatsAppUrl,
} from "@/lib/construction-config";

export const metadata: Metadata = {
  title: "Home — Infrastructure, Engineering & Construction",
  description:
    "NLC Construction division showcasing civil, structural, industrial building, earthworks, completed/ongoing projects, and heavy equipment.",
};

export default function ConstructionHomePage() {
  const waHref = buildConstructionWhatsAppUrl(
    "Hello NLC Construction, I would like to request a project consultation."
  );

  return (
    <>
      <DivisionVideoHero
        videoSrc={CONSTRUCTION_CONTACT.videoSrc}
        posterSrc={CONSTRUCTION_CONTACT.posterSrc}
        accentOverlay="construction"
      >
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#F0A818]/45 bg-[#1C1407]/75 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.26em] text-[#F7CA63] backdrop-blur-md">
            <HardHat className="h-3.5 w-3.5" aria-hidden="true" />
            NLC Construction Division
          </p>
          <h1 className="mt-5 font-display text-[clamp(2.4rem,5.4vw,4.8rem)] font-bold leading-[1.02] tracking-[-0.03em] text-white">
            Engineering Structures Built for Scale.
          </h1>
          <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[#E2DACB]">
            Civil and structural execution, industrial facilities, highway
            infrastructure, heavy machinery deployment, and end-to-end project
            consultations delivered with engineering discipline.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/construction/quote"
              className="nlc-focus nlc-btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
            >
              <span>Request Consultation</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/construction/projects"
              className="nlc-focus inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/45 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-md hover:border-[#F0A818]"
            >
              View Projects
            </Link>
            <a
              href={CONSTRUCTION_CONTACT.phoneHref}
              className="nlc-focus inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-4 py-3 text-xs font-medium text-white"
            >
              <Phone className="h-4 w-4 text-[#F0A818]" />
              <span>Call</span>
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="nlc-focus inline-flex items-center gap-2 rounded-full bg-[#1B7F4B] px-4 py-3 text-xs font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </DivisionVideoHero>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#F0A818]">
              Construction Disciplines
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold">
              Services Built Around Project Delivery
            </h2>
          </div>
          <Link
            href="/construction/services"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F0A818] hover:underline"
          >
            All Services <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {CONSTRUCTION_SERVICES.map((svc, i) => (
            <div
              key={svc.slug}
              className="rounded-3xl border border-[#D8920A]/25 bg-[#110E09] p-7"
            >
              <span className="font-mono text-xs text-[#F0A818]">0{i + 1}</span>
              <h3 className="mt-3 font-display text-2xl font-semibold text-white">
                {svc.title}
              </h3>
              <p className="mt-2 text-sm text-[#C7BFAF]">{svc.summary}</p>
            </div>
          ))}
        </div>
      </section>
      {/* Active Site & Machinery Gallery */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pb-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#F0A818]">
              Field Execution
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold">
              Active Site &amp; Machinery Gallery
            </h2>
          </div>
          <Link
            href="/construction/projects"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F0A818] hover:underline"
          >
            View Projects <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <figure className="overflow-hidden rounded-3xl border border-[#D8920A]/25 bg-[#110E09]">
            <div className="relative aspect-[16/10] overflow-hidden bg-[#050507]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/construction-building.jpg"
                alt="Multi-story reinforced concrete building construction site with tower crane, rebar columns, brick stacks, cement bags, mixer, and crew"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <span className="absolute top-3 left-3 rounded-full border border-[#F0A818]/50 bg-black/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F7CA63] backdrop-blur-md">
                Building Works
              </span>
            </div>
            <figcaption className="p-5">
              <p className="font-display text-xl font-semibold text-white">
                Structural RCC Framing
              </p>
              <p className="mt-1 text-sm text-[#C7BFAF]">
                Multi-story building execution with tower crane lifting, rebar columns, and site crew.
              </p>
            </figcaption>
          </figure>

          <figure className="overflow-hidden rounded-3xl border border-[#D8920A]/25 bg-[#110E09]">
            <div className="relative aspect-[16/10] overflow-hidden bg-[#050507]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/construction-infrastructure.jpg"
                alt="Elevated flyover bridge and highway civil infrastructure project at golden hour with tower cranes, boom pump, concrete mixers, dump truck, and bulldozer"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <span className="absolute top-3 left-3 rounded-full border border-[#F0A818]/50 bg-black/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F7CA63] backdrop-blur-md">
                Civil &amp; Flyover
              </span>
            </div>
            <figcaption className="p-5">
              <p className="font-display text-xl font-semibold text-white">
                Flyover &amp; Highway Infrastructure
              </p>
              <p className="mt-1 text-sm text-[#C7BFAF]">
                Elevated bridge piers, concrete boom pumping, and synchronized heavy civil machinery.
              </p>
            </figcaption>
          </figure>

          <figure className="overflow-hidden rounded-3xl border border-[#D8920A]/25 bg-[#110E09]">
            <div className="relative aspect-[16/10] overflow-hidden bg-[#050507]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/construction-jcb.jpg"
                alt="Yellow JCB 3DX backhoe loader digging red earth along a road construction corridor"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <span className="absolute top-3 left-3 rounded-full border border-[#F0A818]/50 bg-black/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F7CA63] backdrop-blur-md">
                Earthworks
              </span>
            </div>
            <figcaption className="p-5">
              <p className="font-display text-xl font-semibold text-white">
                Excavation &amp; JCB Grading
              </p>
              <p className="mt-1 text-sm text-[#C7BFAF]">
                Yellow JCB 3DX backhoe loader trenching and preparing red-earth road corridors.
              </p>
            </figcaption>
          </figure>
        </div>
      </section>
    </>
  );
}
