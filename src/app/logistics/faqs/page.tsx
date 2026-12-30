import type { Metadata } from "next";
import { LOGISTICS_FAQS } from "@/lib/logistics-config";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Frequently asked questions about NLC Logistics quotes, freight services, and dispatch support.",
};

export default function LogisticsFaqsPage() {
  return (
    <section className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-10 pt-36 pb-24">
      <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#7EB5EA]">Support</p>
      <h1 className="mt-3 font-display text-4xl font-bold text-white">Frequently Asked Questions</h1>
      <div className="mt-8 space-y-4">
        {LOGISTICS_FAQS.map((item) => (
          <div key={item.q} className="rounded-2xl border border-[#4B8FD1]/25 bg-[#090F18] p-6">
            <h2 className="font-display text-lg font-semibold text-white">{item.q}</h2>
            <p className="mt-2 text-sm text-[#B7B3AA] leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
