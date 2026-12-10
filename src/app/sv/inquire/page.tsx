import type { Metadata } from "next";
import { InquireView } from "@/components/inquire/InquireView";

export const metadata: Metadata = {
  title: "Starta projekt — förfrågan och feedback",
  description:
    "Beskriv projektet, välj budgetband och skicka. Varje förfrågan går direkt till Ernst-William och besvaras med en skriftlig teknisk avgränsning inom en arbetsdag.",
  alternates: {
    canonical: "/sv/inquire",
    languages: {
      en: "/inquire",
      sv: "/sv/inquire",
      "zh-CN": "/zh/inquire",
      "x-default": "/inquire",
    },
  },
};

export default function SwedishInquirePage() {
  return <InquireView locale="sv" />;
}
