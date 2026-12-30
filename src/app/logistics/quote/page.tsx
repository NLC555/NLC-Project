import type { Metadata } from "next";
import { MessageCircle, Phone } from "lucide-react";
import { DivisionVideoHero } from "@/components/ui/DivisionVideoHero";
import { QuoteForm } from "@/components/shared/QuoteForm";
import { LOGISTICS_CONTACT, buildWhatsAppUrl } from "@/lib/logistics-config";

export const metadata: Metadata = {
  title: "Get a Quote — Freight & Vehicle Rate Request",
  description:
    "Request a freight quote with pickup, drop, material, weight, vehicle type, and preferred dispatch date from NLC Logistics.",
};

export default async function LogisticsQuotePage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const params = await searchParams;
  const defaultService = params.service ?? "";

  return (
    <>
      <DivisionVideoHero
        videoSrc={LOGISTICS_CONTACT.videoSrc}
        posterSrc={LOGISTICS_CONTACT.posterSrc}
        accentOverlay="logistics"
        minHeightClass="min-h-[42svh]"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#9CC7F5]">
          Freight Quotation
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-[-0.025em] text-white">
          Get a Logistics Quote
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#D0D7E2]">
          Share your pickup, drop, material, weight, vehicle type, and preferred
          date for a tailored freight rate quotation from our dispatch team.
        </p>
      </DivisionVideoHero>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <QuoteForm division="logistics" defaultService={defaultService} />
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-3xl border border-[#4B8FD1]/30 bg-[#090F18] p-6">
            <h2 className="font-display text-xl font-semibold text-white">
              Need an Urgent Dispatch?
            </h2>
            <p className="mt-2 text-sm text-[#B7B3AA]">
              Reach the Logistics desk directly by phone or WhatsApp.
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <a
                href={LOGISTICS_CONTACT.phoneHref}
                className="inline-flex items-center gap-2 rounded-xl border border-[#4B8FD1]/45 bg-[#164875]/30 px-4 py-3 text-sm font-medium text-white hover:bg-[#164875]/50"
              >
                <Phone className="h-4 w-4 text-[#7EB5EA]" />
                <span>{LOGISTICS_CONTACT.phoneDisplay}</span>
              </a>
              <a
                href={buildWhatsAppUrl("Hello NLC Logistics, I have an urgent freight quote request.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1B7F4B] px-4 py-3 text-sm font-semibold text-white hover:bg-[#176b40]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#090F18] p-6 text-xs text-[#9AA4B2] space-y-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F0A818]">
              Fast Response Guarantee
            </p>
            <p>
              After submitting your freight details, send them directly to our
              dispatch desk via WhatsApp or Email for immediate confirmation and
              vehicle availability.
            </p>
          </div>
        </aside>
      </section>
    </>
  );
}
