import type { Metadata } from "next";
import { StoreView } from "@/components/store/StoreView";

export const metadata: Metadata = {
  title: "Butik — hårdvara, fastprisbygge och varumärke",
  description:
    "Tillbehör från svenskt lager och webbpaket med fast scope, prissatta i SEK med 25% moms åt båda hållen. Skräddarsydd utveckling från 4 000 €.",
  alternates: {
    canonical: "/sv/store",
    languages: {
      en: "/store",
      sv: "/sv/store",
      "zh-CN": "/zh/store",
      "x-default": "/store",
    },
  },
  openGraph: {
    locale: "sv_SE",
    title: "Hatake IT butik — hårdvara och byggen med fast scope",
    description:
      "Tillbehör från svenskt lager, webbpaket med fast scope och en tydlig väg till skräddarsydd utveckling.",
    url: "/sv/store",
  },
};

export default function SwedishStorePage() {
  return <StoreView locale="sv" />;
}
