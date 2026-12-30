import type { Metadata } from "next";
import { DivisionVideoHero } from "@/components/ui/DivisionVideoHero";
import { QuoteForm } from "@/components/shared/QuoteForm";
import { CONSTRUCTION_CONTACT } from "@/lib/construction-config";

export const metadata: Metadata = {
  title: "Consultation & Project Quote",
  description:
    "Request a construction consultation, project quote, or RFP discussion with NLC Construction.",
};

export default async function ConstructionQuotePage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const params = await searchParams;
  return (
    <>
      <DivisionVideoHero
        videoSrc={CONSTRUCTION_CONTACT.videoSrc}
        posterSrc={CONSTRUCTION_CONTACT.posterSrc}
        accentOverlay="construction"
        minHeightClass="min-h-[42svh]"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#F7CA63]">
          Project Enquiry
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-white">
          Request a Construction Consultation
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#E2DACB]">
          Our team reviews your request and confirms a consultation slot directly.
        </p>
      </DivisionVideoHero>

      <section className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-10 py-14">
        <QuoteForm division="construction" defaultService={params.service ?? ""} />
      </section>
    </>
  );
}
