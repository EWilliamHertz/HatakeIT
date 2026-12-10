import type { Metadata } from "next";
import { PricingView } from "@/components/pricing/PricingView";
import { PRICING_COPY } from "@/i18n/pricing";

const copy = PRICING_COPY.sv;

export const metadata: Metadata = {
  title: copy.metaTitle,
  description: copy.metaDescription,
  alternates: {
    canonical: "/sv/pricing",
    languages: {
      en: "/pricing",
      sv: "/sv/pricing",
      "zh-CN": "/zh/pricing",
      "x-default": "/pricing",
    },
  },
  openGraph: {
    locale: "sv_SE",
    title: `Hatake IT — ${copy.eyebrowTag}`,
    description: copy.metaDescription,
    url: "/sv/pricing",
  },
};

export default function SwedishPricingPage() {
  return <PricingView locale="sv" />;
}
