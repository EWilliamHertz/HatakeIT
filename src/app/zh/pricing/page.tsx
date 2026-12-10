import type { Metadata } from "next";
import { PricingView } from "@/components/pricing/PricingView";
import { PRICING_COPY } from "@/i18n/pricing";

const copy = PRICING_COPY.zh;

export const metadata: Metadata = {
  title: copy.metaTitle,
  description: copy.metaDescription,
  alternates: {
    canonical: "/zh/pricing",
    languages: {
      en: "/pricing",
      sv: "/sv/pricing",
      "zh-CN": "/zh/pricing",
      "x-default": "/pricing",
    },
  },
  openGraph: {
    locale: "zh_CN",
    title: `Hatake IT — ${copy.eyebrowTag}`,
    description: copy.metaDescription,
    url: "/zh/pricing",
  },
};

export default function ChinesePricingPage() {
  return <PricingView locale="zh" />;
}
