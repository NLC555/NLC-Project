import type { Metadata } from "next";
import { ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { DivisionVideoHero } from "@/components/ui/DivisionVideoHero";
import { LOGISTICS_CONTACT, buildWhatsAppUrl } from "@/lib/logistics-config";

export const metadata: Metadata = {
  title: "Contact — Phone, WhatsApp, Email, Offices & Map",
  description:
    "Contact NLC Logistics via phone, WhatsApp, email, or visit our office and branch addresses.",
};

export default function LogisticsContactPage() {
  const waHref = buildWhatsAppUrl("Hello NLC Logistics, I would like to connect with your team.");

  return (
    <>
      <DivisionVideoHero
        videoSrc={LOGISTICS_CONTACT.videoSrc}
        posterSrc={LOGISTICS_CONTACT.posterSrc}
        accentOverlay="logistics"
        minHeightClass="min-h-[44svh]"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#9CC7F5]">
          Contact NLC Logistics
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-[-0.025em] text-white">
          Direct Dispatch &amp; Office Desk
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#D0D7E2]">
          Reach our logistics and dispatch desk directly for freight bookings,
          route enquiries, and active shipment coordination.
        </p>
      </DivisionVideoHero>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <a
            href={LOGISTICS_CONTACT.phoneHref}
            className="flex items-start gap-4 rounded-2xl border border-[#4B8FD1]/30 bg-[#090F18] p-5 hover:border-[#F0A818]"
          >
            <Phone className="mt-0.5 h-5 w-5 text-[#7EB5EA]" />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7EB5EA]">Phone (Click to Call)</p>
              <p className="mt-1 text-sm font-medium text-white">{LOGISTICS_CONTACT.phoneDisplay}</p>
            </div>
          </a>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-4 rounded-2xl border border-[#1B7F4B]/45 bg-[#091811] p-5 hover:border-[#4ADE80]"
          >
            <MessageCircle className="mt-0.5 h-5 w-5 text-[#4ADE80]" />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#4ADE80]">WhatsApp</p>
              <p className="mt-1 text-sm font-medium text-white">{LOGISTICS_CONTACT.whatsappDisplay}</p>
            </div>
          </a>

          <a
            href={`mailto:${LOGISTICS_CONTACT.email}`}
            className="flex items-start gap-4 rounded-2xl border border-white/15 bg-[#090F18] p-5 hover:border-[#F0A818]"
          >
            <Mail className="mt-0.5 h-5 w-5 text-[#F0A818]" />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F0A818]">Email</p>
              <p className="mt-1 text-sm font-medium text-white">{LOGISTICS_CONTACT.email}</p>
            </div>
          </a>

          <div className="rounded-2xl border border-white/15 bg-[#090F18] p-5">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-[#7EB5EA]" />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7EB5EA]">Head Office</p>
                <p className="mt-1 text-sm text-[#D0D7E2]">{LOGISTICS_CONTACT.headOffice}</p>
                <p className="mt-2 text-xs text-[#848078]">{LOGISTICS_CONTACT.hours}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          {LOGISTICS_CONTACT.branches.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {LOGISTICS_CONTACT.branches.map((b) => (
                <div key={b.label} className="rounded-2xl border border-white/10 bg-[#090F18] p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F0A818]">
                    {b.label}
                  </p>
                  <p className="mt-2 text-sm text-[#D0D7E2]">{b.address}</p>
                  <p className="mt-1 text-xs text-[#848078]">{b.phone}</p>
                </div>
              ))}
            </div>
          )}

          <div className="overflow-hidden rounded-3xl border border-[#4B8FD1]/30 bg-[#090F18] aspect-[16/9] flex items-center justify-center p-6 text-center">
            {LOGISTICS_CONTACT.mapEmbedUrl ? (
              <iframe
                src={LOGISTICS_CONTACT.mapEmbedUrl}
                title="NLC Logistics Office Map"
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="flex flex-col items-center">
                <MapPin className="h-8 w-8 text-[#4B8FD1]" aria-hidden="true" />
                <p className="mt-3 font-display text-xl font-semibold text-white">
                  {LOGISTICS_CONTACT.headOffice}
                </p>
                <p className="mt-1 max-w-md text-xs text-[#9AA4B2]">
                  Visit our office or reach out by phone or WhatsApp for loading
                  bay and dispatch coordination.
                </p>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Lakholi+Main+Road+Reewa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nlc-focus mt-5 inline-flex items-center gap-2 rounded-full border border-[#4B8FD1]/50 bg-[#164875]/35 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:border-[#F0A818] hover:bg-[#164875]/55"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#7EB5EA]" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
