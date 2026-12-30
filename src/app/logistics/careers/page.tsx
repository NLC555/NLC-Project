import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Careers",
  description: "Career opportunities with NLC Logistics.",
};

export default function LogisticsCareersPage() {
  return (
    <section className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-10 pt-36 pb-24">
      <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#7EB5EA]">Careers</p>
      <h1 className="mt-3 font-display text-4xl font-bold text-white">Join NLC Logistics</h1>
      <p className="mt-4 text-sm sm:text-base text-[#B7B3AA] leading-relaxed">
        We welcome applications from experienced drivers, fleet coordinators,
        warehouse staff, operations supervisors, and dispatch executives. Reach
        out to our office to share your profile and enquire about current openings.
      </p>
      <Link
        href="/logistics/contact"
        className="nlc-btn-gold mt-8 inline-flex rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
      >
        Contact Office
      </Link>
    </section>
  );
}
