import type { Metadata } from "next";
import { CapabilitiesView } from "@/components/capabilities/CapabilitiesView";

export const metadata: Metadata = {
  title: "Teknik — stacken bakom varje bygge",
  description:
    "Edge-leverans, serverlös Postgres, Firebase realtidstillstånd, WebGL och tillämpad AI — förklarat som de garantier tekniska köpare faktiskt utvärderar.",
  alternates: {
    canonical: "/sv/capabilities",
    languages: {
      en: "/capabilities",
      sv: "/sv/capabilities",
      "zh-CN": "/zh/capabilities",
      "x-default": "/capabilities",
    },
  },
};

export default function SwedishCapabilitiesPage() {
  return <CapabilitiesView locale="sv" />;
}
