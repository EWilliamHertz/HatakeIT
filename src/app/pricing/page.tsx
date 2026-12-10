import type { Metadata } from "next";
import { PricingView } from "@/components/pricing/PricingView";
import { PRICING_COPY } from "@/i18n/pricing";

const copy = PRICING_COPY.en;

export const metadata: Metadata = {
  title: copy.metaTitle,
  description: copy.metaDescription,
  alternates: {
    canonical: "/pricing",
    languages: {
      en: "/pricing",
      sv: "/sv/pricing",
      "zh-CN": "/zh/pricing",
      "x-default": "/pricing",
    },
  },
  openGraph: {
    locale: "en_GB",
    title: `Hatake IT — ${copy.eyebrowTag}`,
    description: copy.metaDescription,
    url: "/pricing",
  },
};

export default function PricingPage() {
  return <PricingView locale="en" />;
}
