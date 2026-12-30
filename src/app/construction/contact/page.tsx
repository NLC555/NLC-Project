import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { DivisionVideoHero } from "@/components/ui/DivisionVideoHero";
import {
  CONSTRUCTION_CONTACT,
  buildConstructionWhatsAppUrl,
} from "@/lib/construction-config";

export const metadata: Metadata = {
  title: "Contact — NLC Construction Desk",
  description:
    "Connect with NLC Construction via phone, WhatsApp, email, or office desk.",
};

export default function ConstructionContactPage() {
  const waHref = buildConstructionWhatsAppUrl(
    "Hello NLC Construction, I would like to discuss a project."
  );

  return (
    <>
      <DivisionVideoHero
        videoSrc={CONSTRUCTION_CONTACT.videoSrc}
        posterSrc={CONSTRUCTION_CONTACT.posterSrc}
        accentOverlay="construction"
        minHeightClass="min-h-[42svh]"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#F7CA63]">
          Contact NLC Construction
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-white">
          Project &amp; Engineering Desk
        </h1>
      </DivisionVideoHero>

      <section className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-10 py-16 grid grid-cols-1 sm:grid-cols-2 gap-5">
        <a href={CONSTRUCTION_CONTACT.phoneHref} className="rounded-2xl border border-[#D8920A]/30 bg-[#110E09] p-6 flex items-start gap-3">
          <Phone className="h-5 w-5 text-[#F0A818]" />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F0A818]">Phone</p>
            <p className="mt-1 text-sm text-white">{CONSTRUCTION_CONTACT.phoneDisplay}</p>
          </div>
        </a>
        <a href={waHref} target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-[#1B7F4B]/45 bg-[#091811] p-6 flex items-start gap-3 hover:border-[#4ADE80]">
          <MessageCircle className="h-5 w-5 text-[#4ADE80]" />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#4ADE80]">WhatsApp</p>
            <p className="mt-1 text-sm font-medium text-white">{CONSTRUCTION_CONTACT.whatsappDisplay}</p>
            <p className="mt-0.5 text-xs text-[#9E9789]">Chat with Construction Desk</p>
          </div>
        </a>
        <a href={`mailto:${CONSTRUCTION_CONTACT.email}`} className="rounded-2xl border border-white/15 bg-[#110E09] p-6 flex items-start gap-3">
          <Mail className="h-5 w-5 text-[#F0A818]" />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F0A818]">Email</p>
            <p className="mt-1 text-sm text-white">{CONSTRUCTION_CONTACT.email}</p>
          </div>
        </a>
        <div className="rounded-2xl border border-white/15 bg-[#110E09] p-6 flex items-start gap-3">
          <MapPin className="h-5 w-5 text-[#F0A818]" />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F0A818]">Office</p>
            <p className="mt-1 text-sm text-[#D4CEC2]">{CONSTRUCTION_CONTACT.address}</p>
            <p className="mt-1 text-xs text-[#9E9789]">{CONSTRUCTION_CONTACT.hours}</p>
          </div>
        </div>
      </section>
    </>
  );
}
