import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "生产级 Web 平台与浏览器原生 3D",
  description:
    "Hatake IT 是一家由创始人主导的瑞典工作室。25 个线上项目——瑞典零售基础设施、浏览器游戏与金融工作台——由与你直接对话的工程师设计、构建并维护。固定范围项目 1 699 克朗起，定制开发 4 000 欧元起。",
  alternates: {
    canonical: "/zh",
    languages: { en: "/", sv: "/sv", "zh-CN": "/zh", "x-default": "/" },
  },
  openGraph: {
    locale: "zh_CN",
    title: "Hatake IT — 生产级 Web 平台与浏览器原生 3D",
    description:
      "创始人主导的瑞典工作室。25 个线上项目、浏览器游戏，以及基于可验证来源的 AI 系统。",
    url: "/zh",
  },
};

export default function MandarinLayout({ children }: { children: React.ReactNode }) {
  return children;
}
