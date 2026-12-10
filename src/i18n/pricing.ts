import type { Locale } from "./locales";

export interface PlanCopy {
  name: string;
  blurb: string;
  features: string[];
  badge?: string;
}

export interface PricingCopy {
  metaTitle: string;
  metaDescription: string;
  eyebrowTag: string;
  eyebrowCode: string;
  title: string;
  lead: string;
  primaryCta: string;
  secondaryCta: string;
  stats: { label: string; value: string }[];
  units: Record<"one-time" | "monthly" | "hourly" | "daily", string>;
  tiers: { tag: string; code: string; title: string; intro: string; buy: string; detail: string };
  plans: Record<string, PlanCopy>;
  care: { tag: string; code: string; title: string; intro: string; cta: string; note: string };
  hourly: { tag: string; code: string; title: string; intro: string; cta: string; note: string };
  hardware: { tag: string; code: string; title: string; intro: string; cta: string };
  vatNote: string;
  closing: { title: string; body: string; cta: string; secondary: string };
}

export const PRICING_COPY: Record<Locale, PricingCopy> = {
  en: {
    metaTitle: "Pricing — websites, care plans and hourly work",
    metaDescription:
      "Fixed, published prices for website audits, landing pages and storefronts, monthly care plans and hourly engineering — all in SEK including 25% VAT.",
    eyebrowTag: "Price List",
    eyebrowCode: "HATAKE IT // PRICING",
    title: "Every price, published before you ask.",
    lead:
      "Audits, landing pages and storefronts at fixed scope, monthly care from 249 kr, engineering by the hour. Prices include 25% Swedish VAT and nothing is quoted after a hidden discovery phase.",
    primaryCta: "Start a project",
    secondaryCta: "See the store",
    stats: [
      { label: "Fixed scope from", value: "1 699 kr" },
      { label: "Care plans from", value: "249 kr/mo" },
      { label: "Engineering", value: "690 kr/h" },
    ],
    units: { "one-time": "one-time", monthly: "per month", hourly: "per hour", daily: "per day" },
    tiers: {
      tag: "Fixed Scope",
      code: "BUY WITHOUT A CALL",
      title: "Fixed-price builds",
      intro:
        "Buy first, talk second — each of these is delivered against a written scope, and the audit is credited against a rebuild.",
      buy: "Buy in the store",
      detail: "Delivery",
    },
    plans: {
      audit: {
        name: "Website Audit",
        blurb:
          "A written memo on the site you already run: what to keep, what to replace, what a rebuild would cost.",
        features: [
          "Two-page written memo within 5 business days",
          "Speed, mobile layout, SEO and conversion review",
          "Credited in full against a rebuild within 60 days",
        ],
        badge: "Buy first",
      },
      landing: {
        name: "Landing Page Sprint",
        blurb:
          "One page with up to five sections, mobile-first, deployed with SSL on your domain.",
        features: [
          "One page, up to five sections, 375px to desktop",
          "Next.js build with SEO and Open Graph",
          "Live on Firebase or Vercel with your domain",
        ],
        badge: "Most chosen",
      },
      storefront: {
        name: "Storefront Starter",
        blurb:
          "Catalogue, cart and order capture with a product manager you control, on the same stack as this site.",
        features: [
          "Catalogue, cart and order capture",
          "Product and price CMS you edit yourself",
          "25% Swedish VAT handled both ways",
        ],
      },
      "care-basic": {
        name: "Care Basic",
        blurb: "Keep an existing site alive, patched and backed up.",
        features: [
          "Uptime and SSL monitoring",
          "Monthly dependency and security updates",
          "Weekly off-site backup, restore on request",
        ],
      },
      "care-studio": {
        name: "Care Studio",
        blurb: "Basic care plus two hours of changes every month.",
        features: [
          "Everything in Care Basic",
          "2 hours of edits or fixes each month",
          "Copy, image and pricing updates",
          "Priority reply within one business day",
        ],
        badge: "Best value",
      },
      "care-partner": {
        name: "Care Partner",
        blurb: "For a site that is also a sales channel, with someone on call.",
        features: [
          "Everything in Care Studio",
          "5 hours of changes each month",
          "Monthly performance and conversion report",
          "New sections and A/B tests",
        ],
      },
      hourly: {
        name: "Engineering, hourly",
        blurb: "Everything outside a fixed scope: integrations, fixes, migrations.",
        features: [
          "Billed in 2-hour blocks",
          "Written summary after each block",
          "No retainer required",
        ],
      },
      "day-rate": {
        name: "Full day",
        blurb: "Eight focused hours, booked ahead, for a sprint or a launch.",
        features: [
          "8 hours in one day",
          "Includes planning and handover notes",
          "Cheaper than 7 hourly blocks",
        ],
      },
    },
    care: {
      tag: "Retainers",
      code: "MONTHLY CARE",
      title: "Care plans",
      intro:
        "Hosting, updates, monitoring and a fixed number of hours each month. Cancel with one month's notice.",
      cta: "Ask about a care plan",
      note: "Care plans cover sites built by Hatake IT and sites inherited from elsewhere.",
    },
    hourly: {
      tag: "Time & Materials",
      code: "HOURLY RATE",
      title: "By the hour or by the day",
      intro:
        "For work that a fixed scope cannot describe honestly — integrations, data migrations, debugging someone else's stack.",
      cta: "Book an hour",
      note: "Invoiced after the work with a written summary; no deposit for the first booking.",
    },
    hardware: {
      tag: "Hardware",
      code: "IN STOCK, SWEDEN",
      title: "Accessories, repriced",
      intro: "Stocked in Sweden, shipped in 2–4 business days.",
      cta: "Open the store",
    },
    vatNote: "All prices are shown in SEK including 25% Swedish VAT (moms).",
    closing: {
      title: "Not sure which one fits?",
      body: "Send the shape of the problem and you get an honest answer — including when the answer is that you do not need to buy anything.",
      cta: "Send an inquiry",
      secondary: "Read the capabilities",
    },
  },
  sv: {
    metaTitle: "Priser — hemsidor, skötselavtal och timarbete",
    metaDescription:
      "Publicerade fastpriser för webbanalys, landningssidor och butiker, månadsavtal och timkonsultation — i SEK inklusive 25% moms.",
    eyebrowTag: "Prislista",
    eyebrowCode: "HATAKE IT // PRISER",
    title: "Varje pris, publicerat innan du frågar.",
    lead:
      "Analys, landningssidor och butiker med fast scope, skötsel från 249 kr i månaden och utveckling per timme. Priserna är inklusive 25% moms och inget offereras efter en dold förstudie.",
    primaryCta: "Starta projekt",
    secondaryCta: "Till butiken",
    stats: [
      { label: "Fastpris från", value: "1 699 kr" },
      { label: "Skötsel från", value: "249 kr/mån" },
      { label: "Utveckling", value: "690 kr/h" },
    ],
    units: { "one-time": "engångspris", monthly: "per månad", hourly: "per timme", daily: "per dag" },
    tiers: {
      tag: "Fast scope",
      code: "KÖP UTAN SAMTAL",
      title: "Byggen med fast pris",
      intro:
        "Köp först, prata sedan — varje paket levereras mot en skriftlig omfattning, och analysen räknas av mot ett ombygge.",
      buy: "Köp i butiken",
      detail: "Leverans",
    },
    plans: {
      audit: {
        name: "Webbanalys",
        blurb:
          "Ett skriftligt pm om sidan du redan driver: vad som ska behållas, vad som ska bytas och vad ett ombygge skulle kosta.",
        features: [
          "Två sidor skriftligt pm inom 5 arbetsdagar",
          "Granskning av hastighet, mobil, SEO och konvertering",
          "Räknas av i sin helhet mot ombygge inom 60 dagar",
        ],
        badge: "Börja här",
      },
      landing: {
        name: "Landningssida",
        blurb:
          "En sida med upp till fem sektioner, mobil först, publicerad med SSL på din domän.",
        features: [
          "En sida, upp till fem sektioner, 375 px till desktop",
          "Next.js-bygge med SEO och Open Graph",
          "Live på Firebase eller Vercel med din domän",
        ],
        badge: "Vanligast",
      },
      storefront: {
        name: "Butiksstart",
        blurb:
          "Katalog, kundvagn och orderbokning med en produktadmin du själv styr, på samma stack som den här sidan.",
        features: [
          "Katalog, kundvagn och orderbokning",
          "Produkt- och prissystem du redigerar själv",
          "25% svensk moms åt båda hållen",
        ],
      },
      "care-basic": {
        name: "Skötsel Bas",
        blurb: "Håll en befintlig sida levande, uppdaterad och säkerhetskopierad.",
        features: [
          "Övervakning av drifttid och SSL",
          "Månatliga beroende- och säkerhetsuppdateringar",
          "Veckovis extern säkerhetskopia, återställning på begäran",
        ],
      },
      "care-studio": {
        name: "Skötsel Studio",
        blurb: "Bas plus två timmars ändringar varje månad.",
        features: [
          "Allt i Skötsel Bas",
          "2 timmar ändringar eller fixar per månad",
          "Uppdatering av text, bilder och priser",
          "Prioriterat svar inom en arbetsdag",
        ],
        badge: "Mest värde",
      },
      "care-partner": {
        name: "Skötsel Partner",
        blurb: "För en sida som också är en säljkanal, med någon som svarar.",
        features: [
          "Allt i Skötsel Studio",
          "5 timmar ändringar per månad",
          "Månadsrapport för prestanda och konvertering",
          "Nya sektioner och A/B-tester",
        ],
      },
      hourly: {
        name: "Utveckling per timme",
        blurb: "Allt som ligger utanför ett fast scope: integrationer, fixar, migreringar.",
        features: [
          "Faktureras i block om 2 timmar",
          "Skriftlig sammanfattning efter varje block",
          "Inget avtal krävs",
        ],
      },
      "day-rate": {
        name: "Hel dag",
        blurb: "Åtta fokuserade timmar, bokade i förväg, för en sprint eller lansering.",
        features: [
          "8 timmar under en dag",
          "Inkluderar planering och överlämning",
          "Billigare än sju timblock",
        ],
      },
    },
    care: {
      tag: "Avtal",
      code: "MÅNADSVIS SKÖTSEL",
      title: "Skötselavtal",
      intro:
        "Drift, uppdateringar, övervakning och ett fast antal timmar varje månad. Avslutas med en månads uppsägning.",
      cta: "Fråga om skötsel",
      note: "Avtalen gäller sidor byggda av Hatake IT och sidor som tagits över från någon annan.",
    },
    hourly: {
      tag: "Löpande",
      code: "TIMMPRIS",
      title: "Per timme eller per dag",
      intro:
        "För arbete som ett fast scope inte kan beskriva ärligt — integrationer, datamigreringar, felsökning i någon annans stack.",
      cta: "Boka en timme",
      note: "Faktureras efter arbetet med skriftlig sammanfattning; ingen förskottsbetalning första gången.",
    },
    hardware: {
      tag: "Hårdvara",
      code: "I LAGER, SVERIGE",
      title: "Tillbehör, nya priser",
      intro: "Lager i Sverige, leverans inom 2–4 arbetsdagar.",
      cta: "Öppna butiken",
    },
    vatNote: "Alla priser visas i SEK inklusive 25% moms.",
    closing: {
      title: "Osäker på vilket som passar?",
      body: "Beskriv problemet och du får ett ärligt svar — även när svaret är att du inte behöver köpa något.",
      cta: "Skicka förfrågan",
      secondary: "Läs om kapaciteten",
    },
  },
  zh: {
    metaTitle: "价格 — 网站、月度维护与按小时开发",
    metaDescription:
      "公开透明的固定价格：网站诊断、落地页、网店搭建、月度维护与按小时工程服务，均为瑞典克朗并含 25% 增值税。",
    eyebrowTag: "价目表",
    eyebrowCode: "HATAKE IT // 价格",
    title: "所有价格，在你开口之前就已公开。",
    lead:
      "诊断、落地页与网店按固定范围交付，月度维护每月 249 克朗起，工程按小时计费。价格已含 25% 瑞典增值税，没有隐藏的前期调研费用。",
    primaryCta: "启动项目",
    secondaryCta: "进入商店",
    stats: [
      { label: "固定价格起", value: "1 699 kr" },
      { label: "维护起", value: "249 kr/月" },
      { label: "工程服务", value: "690 kr/小时" },
    ],
    units: { "one-time": "一次性", monthly: "每月", hourly: "每小时", daily: "每天" },
    tiers: {
      tag: "固定范围",
      code: "无需通话即可下单",
      title: "固定价格交付",
      intro: "先购买，再沟通——每个套餐都按书面范围交付，诊断费用可在重建项目中全额抵扣。",
      buy: "在商店购买",
      detail: "交付",
    },
    plans: {
      audit: {
        name: "网站诊断",
        blurb: "针对你现有网站的书面报告：保留什么、替换什么、重建要花多少钱。",
        features: [
          "5 个工作日内交付两页书面报告",
          "速度、移动端、SEO 与转化率审查",
          "60 天内重建可全额抵扣",
        ],
        badge: "从这开始",
      },
      landing: {
        name: "落地页冲刺",
        blurb: "单页最多五个区块，移动优先，部署到你的域名并配置 SSL。",
        features: [
          "单页最多五个区块，适配 375px 至桌面",
          "Next.js 构建，含 SEO 与 Open Graph",
          "部署到 Firebase 或 Vercel，绑定你的域名",
        ],
        badge: "最常选择",
      },
      storefront: {
        name: "网店起步",
        blurb: "目录、购物车与订单收集，附带由你掌控的商品管理后台，技术栈与本网站相同。",
        features: [
          "目录、购物车与订单收集",
          "可自行编辑的商品与价格后台",
          "双向处理 25% 瑞典增值税",
        ],
      },
      "care-basic": {
        name: "维护 基础",
        blurb: "让已有网站稳定运行、及时修补并定期备份。",
        features: [
          "可用性与 SSL 监控",
          "每月依赖与安全更新",
          "每周异地备份，可随时恢复",
        ],
      },
      "care-studio": {
        name: "维护 工作室",
        blurb: "基础维护，外加每月两小时的改动。",
        features: [
          "包含基础维护全部内容",
          "每月 2 小时修改或修复",
          "文案、图片与价格更新",
          "一个工作日内优先回复",
        ],
        badge: "最超值",
      },
      "care-partner": {
        name: "维护 伙伴",
        blurb: "面向同时承担销售渠道的网站，随时有人在。",
        features: [
          "包含工作室维护全部内容",
          "每月 5 小时改动",
          "每月性能与转化报告",
          "新区块与 A/B 测试",
        ],
      },
      hourly: {
        name: "按小时开发",
        blurb: "固定范围之外的一切：集成、修复、迁移。",
        features: ["以 2 小时为单位计费", "每个时段后提供书面总结", "无需签订长期合同"],
      },
      "day-rate": {
        name: "整日开发",
        blurb: "提前预约的八小时专注时间，适合冲刺或上线。",
        features: ["一天 8 小时", "包含规划与交接说明", "比七个计费小时更便宜"],
      },
    },
    care: {
      tag: "长期合作",
      code: "月度维护",
      title: "维护方案",
      intro: "托管、更新、监控，以及每月固定小时数。提前一个月通知即可终止。",
      cta: "咨询维护方案",
      note: "维护方案同时覆盖 Hatake IT 构建的网站与从他人处接手的网站。",
    },
    hourly: {
      tag: "按时计费",
      code: "小时费率",
      title: "按小时或按天",
      intro: "适合无法用固定范围诚实描述的工作——集成、数据迁移、排查别人的技术栈。",
      cta: "预约一小时",
      note: "工作完成后开具发票并附书面总结；首次预约无需预付。",
    },
    hardware: {
      tag: "硬件",
      code: "瑞典现货",
      title: "配件，已调价",
      intro: "瑞典现货，2–4 个工作日内发货。",
      cta: "打开商店",
    },
    vatNote: "所有价格以瑞典克朗显示，含 25% 瑞典增值税（moms）。",
    closing: {
      title: "不确定该选哪个？",
      body: "把问题描述给我，你会得到诚实的回答——包括你其实什么都不需要买的那种回答。",
      cta: "发送咨询",
      secondary: "查看技术能力",
    },
  },
};
