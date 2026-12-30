import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for NLC Logistics customer enquiries and freight quotations.",
};

export default function LogisticsPrivacyPage() {
  return (
    <section className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-10 pt-36 pb-24 space-y-4 text-sm text-[#C7CDD6]">
      <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#7EB5EA]">Legal</p>
      <h1 className="font-display text-4xl font-bold text-white">Privacy Policy</h1>
      <p>
        Narayana Logistics &amp; Construction respects your privacy. Information
        submitted through quote and contact forms (such as name, phone number,
        email address, and cargo route details) is used strictly to respond to
        your enquiry, prepare quotations, and coordinate requested services.
      </p>
      <p className="text-xs text-[#848078]">
        We do not sell or share your personal contact information with unrelated
        third parties. For privacy or data enquiries, please reach out to our office desk.
      </p>
    </section>
  );
}
