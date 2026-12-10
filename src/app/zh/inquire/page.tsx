import type { Metadata } from "next";
import { InquireView } from "@/components/inquire/InquireView";

export const metadata: Metadata = {
  title: "发起项目 — 咨询与反馈",
  description:
    "填写项目需求、选择预算区间并发送。每份咨询直达 Ernst-William，一个工作日内回复书面的技术界定说明。",
  alternates: {
    canonical: "/zh/inquire",
    languages: {
      en: "/inquire",
      sv: "/sv/inquire",
      "zh-CN": "/zh/inquire",
      "x-default": "/inquire",
    },
  },
};

export default function ChineseInquirePage() {
  return <InquireView locale="zh" />;
}
