import type { Locale } from "./locales";
import type { TodoCategory } from "@/data/studio-todos";

export interface NavItemCopy {
  href: string;
  label: string;
  mobileLabel: string;
}

export interface NavCopy {
  items: NavItemCopy[];
  cta: string;
  switcherLabel: string;
  drawerLabel: string;
}

const NAV_HREFS = [
  "/",
  "/ai-solutions",
  "/portfolio",
  "/store",
  "/pricing",
  "/capabilities",
  "/inquire",
] as const;

export const NAV_COPY: Record<Locale, NavCopy> = {
  en: {
    items: [
      { href: NAV_HREFS[0], label: "Home", mobileLabel: "Home" },
      { href: NAV_HREFS[1], label: "AI Solutions", mobileLabel: "AI" },
      { href: NAV_HREFS[2], label: "Portfolio", mobileLabel: "Work" },
      { href: NAV_HREFS[3], label: "Store", mobileLabel: "Store" },
      { href: NAV_HREFS[4], label: "Pricing", mobileLabel: "Prices" },
      { href: NAV_HREFS[5], label: "Capabilities", mobileLabel: "Stack" },
      { href: NAV_HREFS[6], label: "Inquire", mobileLabel: "Inquire" },
    ],
    cta: "Start a Project",
    switcherLabel: "Language",
    drawerLabel: "Toggle navigation drawer",
  },
  sv: {
    items: [
      { href: NAV_HREFS[0], label: "Hem", mobileLabel: "Hem" },
      { href: NAV_HREFS[1], label: "AI-lösningar", mobileLabel: "AI" },
      { href: NAV_HREFS[2], label: "Portfolio", mobileLabel: "Arbete" },
      { href: NAV_HREFS[3], label: "Butik", mobileLabel: "Butik" },
      { href: NAV_HREFS[4], label: "Priser", mobileLabel: "Priser" },
      { href: NAV_HREFS[5], label: "Teknik", mobileLabel: "Stack" },
      { href: NAV_HREFS[6], label: "Kontakt", mobileLabel: "Kontakt" },
    ],
    cta: "Starta projekt",
    switcherLabel: "Språk",
    drawerLabel: "Öppna navigeringsmenyn",
  },
  zh: {
    items: [
      { href: NAV_HREFS[0], label: "首页", mobileLabel: "首页" },
      { href: NAV_HREFS[1], label: "AI 方案", mobileLabel: "AI" },
      { href: NAV_HREFS[2], label: "作品集", mobileLabel: "作品" },
      { href: NAV_HREFS[3], label: "商店", mobileLabel: "商店" },
      { href: NAV_HREFS[4], label: "价格", mobileLabel: "价格" },
      { href: NAV_HREFS[5], label: "技术栈", mobileLabel: "技术" },
      { href: NAV_HREFS[6], label: "咨询", mobileLabel: "咨询" },
    ],
    cta: "启动项目",
    switcherLabel: "语言",
    drawerLabel: "打开导航菜单",
  },
};

export interface FooterCopy {
  description: string;
  architectureHeading: string;
  telemetryHeading: string;
  edgeStatus: string;
  operational: string;
  region: string;
  regionValue: string;
  attribution: string;
  builtIn: string;
  privacy: string;
  /** The single site-wide entry point to /board. */
  boardLink: string;
  routes: Record<string, string>;
}

export const FOOTER_COPY: Record<Locale, FooterCopy> = {
  en: {
    description:
      "A founder-led Swedish studio. Production Next.js platforms, browser-native 3D and evidence-grounded AI systems — designed, built and maintained by the person you speak to.",
    architectureHeading: "Studio Architecture",
    telemetryHeading: "Engineering Telemetry",
    edgeStatus: "Edge Status",
    operational: "Operational",
    region: "Region",
    regionValue: "Nordics / EU Edge",
    attribution: "Attribution",
    builtIn: "Built and maintained in Sweden",
    privacy: "Privacy",
    boardLink: "Studio board & task manager",
    routes: {
      "/": "Home",
      "/memo": "Founder Voice Memo",
      "/ai-solutions": "AI Solutions",
      "/portfolio": "Portfolio (Vercel Resume)",
      "/store": "Nordic Store",
      "/pricing": "Pricing",
      "/investor": "Investor & Donations",
      "/investor/terms": "Investor Terms",
      "/capabilities": "Capabilities & Stack",
      "/inquire": "Start a Project / Feedback",
      "/privacy": "Privacy & Data",
      "/memoirs": "The Book — Memoirs from the Psych Ward",
    },
  },
  sv: {
    description:
      "En grundarledd svensk studio. Produktionsklara Next.js-plattformar, 3D direkt i webbläsaren och AI-system som vilar på verifierbara källor — designade, byggda och underhållna av personen du pratar med.",
    architectureHeading: "Studions struktur",
    telemetryHeading: "Driftstelemetri",
    edgeStatus: "Edge-status",
    operational: "I drift",
    region: "Region",
    regionValue: "Norden / EU-edge",
    attribution: "Avsändare",
    builtIn: "Byggt och underhållet i Sverige",
    privacy: "Integritet",
    boardLink: "Studiotavla & uppgiftshanterare",
    routes: {
      "/": "Hem",
      "/memo": "Grundarens röstmemo",
      "/ai-solutions": "AI-lösningar",
      "/portfolio": "Portfolio (Vercel-CV)",
      "/store": "Nordisk butik",
      "/pricing": "Priser",
      "/investor": "Investerare & donationer",
      "/investor/terms": "Investerarvillkor",
      "/capabilities": "Kapaciteter & stack",
      "/inquire": "Starta projekt / feedback",
      "/privacy": "Integritet & data",
      "/memoirs": "Boken — Memoirs from the Psych Ward",
    },
  },
  zh: {
    description:
      "一家由创始人主导的瑞典工作室。生产级 Next.js 平台、浏览器原生 3D 与基于可验证来源的 AI 系统——由与你对话的人亲自设计、构建并维护。",
    architectureHeading: "站点结构",
    telemetryHeading: "工程遥测",
    edgeStatus: "边缘状态",
    operational: "运行正常",
    region: "区域",
    regionValue: "北欧 / 欧盟边缘",
    attribution: "归属",
    builtIn: "在瑞典构建与维护",
    privacy: "隐私",
    boardLink: "工作室看板与任务管理",
    routes: {
      "/": "首页",
      "/memo": "创始人语音备忘",
      "/ai-solutions": "AI 方案",
      "/portfolio": "作品集（Vercel 履历）",
      "/store": "北欧商店",
      "/pricing": "价格",
      "/investor": "投资与捐赠",
      "/investor/terms": "投资条款",
      "/capabilities": "能力与技术栈",
      "/inquire": "发起项目 / 反馈",
      "/privacy": "隐私与数据",
      "/memoirs": "书籍 — Memoirs from the Psych Ward",
    },
  },
};

export interface StudioTodoCopy {
  heading: string;
  intro: string;
  live: string;
  sourceBadge: string;
  more: string;
  categories: Record<TodoCategory, string>;
}

/**
 * Footer studio board. The entries themselves come from Firestore; this is
 * only the chrome, translated by hand so the board never depends on a model
 * call to be readable.
 */
export const STUDIO_TODO_COPY: Record<Locale, StudioTodoCopy> = {
  en: {
    heading: "Studio board",
    intro:
      "What I am saying, doing and reviewing right now — the working premises of each project. Original in English.",
    live: "Live",
    sourceBadge: "SV/中文 by Hatake IT",
    more: "Open items are listed newest first.",
    categories: { "To say": "To say", "To do": "To do", "To review": "To review" },
  },
  sv: {
    heading: "Studiotavlan",
    intro:
      "Vad jag säger, gör och granskar just nu — arbetsläget i varje projekt. Originalet är på engelska.",
    live: "Live",
    sourceBadge: "SV/中文 av Hatake IT",
    more: "Öppna punkter listas med nyaste först.",
    categories: {
      "To say": "Att säga",
      "To do": "Att göra",
      "To review": "Att granska",
    },
  },
  zh: {
    heading: "工作室看板",
    intro:
      "此刻正在说明、推进与复核的事项——每个项目的工作进展。原文为英文。",
    live: "实时",
    sourceBadge: "SV/中文 由 Hatake IT 翻译",
    more: "未完成事项按最新排序。",
    categories: {
      "To say": "待说明",
      "To do": "待完成",
      "To review": "待复核",
    },
  },
};
