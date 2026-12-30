import type { Metadata } from "next";
import { LogisticsShell } from "@/components/logistics/LogisticsShell";

export const metadata: Metadata = {
  title: {
    default: "NLC Logistics | Freight, Fleet & Container Transport",
    template: "%s | NLC Logistics",
  },
  description:
    "NLC Logistics — Full truckload, part load, container transport, bulk material, equipment movement, warehousing, fleet showcase, and freight quotes.",
};

export default function LogisticsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <LogisticsShell>{children}</LogisticsShell>;
}
