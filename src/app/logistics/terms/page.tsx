import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms and conditions governing NLC Logistics freight enquiries and services.",
};

export default function LogisticsTermsPage() {
  return (
    <section className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-10 pt-36 pb-24 space-y-4 text-sm text-[#C7CDD6]">
      <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#7EB5EA]">Legal</p>
      <h1 className="font-display text-4xl font-bold text-white">Terms &amp; Conditions</h1>
      <p>
        All freight quotations requested through this website are indicative and
        subject to final written confirmation, vehicle availability, and agreed
        carriage terms. For complete terms of service or contract agreements,
        please contact our office desk directly.
      </p>
    </section>
  );
}
