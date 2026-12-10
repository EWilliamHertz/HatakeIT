import type { Metadata } from "next";
import { CapabilitiesView } from "@/components/capabilities/CapabilitiesView";

export const metadata: Metadata = {
  title: "技术栈 —— 每个项目背后的工程体系",
  description:
    "边缘交付、无服务器 Postgres、Firebase 实时状态、WebGL 与应用型 AI —— 以技术买家真正评估的保证来说明。",
  alternates: {
    canonical: "/zh/capabilities",
    languages: {
      en: "/capabilities",
      sv: "/sv/capabilities",
      "zh-CN": "/zh/capabilities",
      "x-default": "/capabilities",
    },
  },
};

export default function ChineseCapabilitiesPage() {
  return <CapabilitiesView locale="zh" />;
}
