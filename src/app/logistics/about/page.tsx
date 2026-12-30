import type { Metadata } from "next";
import { ShieldCheck, Building2, Users } from "lucide-react";
import { DivisionVideoHero } from "@/components/ui/DivisionVideoHero";
import { LOGISTICS_CONTACT } from "@/lib/logistics-config";

export const metadata: Metadata = {
  title: "About — Company History, Registrations & Clients",
  description:
    "Learn about NLC Logistics company background, registrations such as GST, and approved client references.",
};

export default function LogisticsAboutPage() {
  return (
    <>
      <DivisionVideoHero
        videoSrc={LOGISTICS_CONTACT.videoSrc}
        posterSrc={LOGISTICS_CONTACT.posterSrc}
        accentOverlay="logistics"
        minHeightClass="min-h-[46svh]"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#9CC7F5]">
          About NLC Logistics
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-[-0.025em] text-white">
          Narayana Logistics &amp; Construction
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#D0D7E2]">
          Reliable freight transportation, container haulage, and warehousing
          solutions built to support industrial and commercial operations.
        </p>
      </DivisionVideoHero>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-3xl border border-[#4B8FD1]/25 bg-[#090F18] p-7">
          <Building2 className="h-6 w-6 text-[#4B8FD1]" />
          <h2 className="mt-4 font-display text-2xl font-semibold text-white">
            Company Profile
          </h2>
          <p className="mt-3 text-sm text-[#B7B3AA] leading-relaxed">
            Narayana Logistics &amp; Construction operates dedicated Logistics and
            Construction divisions focused on dependable scheduling, safe cargo
            handling, and responsive dispatch coordination.
          </p>
        </div>

        <div className="rounded-3xl border border-[#D8920A]/30 bg-[#0E0B07] p-7">
          <ShieldCheck className="h-6 w-6 text-[#F0A818]" />
          <h2 className="mt-4 font-display text-2xl font-semibold text-white">
            Registrations &amp; GST
          </h2>
          <p className="mt-3 text-sm text-[#C7BFAF]">
            <strong className="text-white">GSTIN:</strong> {LOGISTICS_CONTACT.gstNumber}
          </p>
          <p className="mt-2 text-xs text-[#9E9789]">
            Official business registration and compliance documents are provided
            with commercial quotations and tax invoices.
          </p>
        </div>

        <div className="rounded-3xl border border-[#4B8FD1]/25 bg-[#090F18] p-7">
          <Users className="h-6 w-6 text-[#4B8FD1]" />
          <h2 className="mt-4 font-display text-2xl font-semibold text-white">
            Industrial Partnerships
          </h2>
          <p className="mt-3 text-sm text-[#B7B3AA] leading-relaxed">
            Serving manufacturers, distributors, contractors, and commercial
            enterprises with flexible spot dispatches and long-term transport support.
          </p>
        </div>
      </section>
    </>
  );
}
