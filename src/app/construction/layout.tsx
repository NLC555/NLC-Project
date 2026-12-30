import type { Metadata } from "next";
import { ConstructionShell } from "@/components/construction/ConstructionShell";

export const metadata: Metadata = {
  title: {
    default: "NLC Construction | Civil, Structural & Infrastructure",
    template: "%s | NLC Construction",
  },
  description:
    "NLC Construction — Civil and structural works, industrial buildings, infrastructure, project portfolio, heavy equipment, and project consultations.",
};

export default function ConstructionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ConstructionShell>{children}</ConstructionShell>;
}
