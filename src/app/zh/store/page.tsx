import type { Metadata } from "next";
import { StoreView } from "@/components/store/StoreView";

export const metadata: Metadata = {
  title: "商店 —— 硬件、固定范围建站与品牌",
  description:
    "瑞典仓现货配件与固定范围网站套餐，以瑞典克朗计价并双向显示 25% 增值税。定制开发 4 000 欧元起。",
  alternates: {
    canonical: "/zh/store",
    languages: {
      en: "/store",
      sv: "/sv/store",
      "zh-CN": "/zh/store",
      "x-default": "/store",
    },
  },
  openGraph: {
    locale: "zh_CN",
    title: "Hatake IT 商店 —— 硬件与固定范围建站",
    description: "瑞典仓现货配件、固定范围网站套餐，以及通往定制开发的清晰路径。",
    url: "/zh/store",
  },
};

export default function ChineseStorePage() {
  return <StoreView locale="zh" />;
}
