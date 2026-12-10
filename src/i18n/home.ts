import type { Locale } from "./locales";

export interface CapabilityCopy {
  tagline: string;
  description: string;
}

export interface HomeCopy {
  hero: {
    eyebrowTag: string;
    eyebrowCode: string;
    title: string;
    lead: string;
    primaryCta: string;
    secondaryCta: string;
    pricePrefix: string;
    priceLink: string;
    priceSuffix: string;
    brandButton: string;
  };
  stats: { value: string; label: string }[];
  rail: { badge: string; tutorialTitle: string; tutorialMeta: string };
  clients: { label: string };
  stack: { label: string };
  capabilities: {
    tag: string;
    code: string;
    title: string;
    link: string;
    cards: Record<string, CapabilityCopy>;
  };
  work: {
    tag: string;
    code: string;
    title: string;
    cta: string;
    live: string;
    launch: string;
    specs: string;
    note: string;
  };
  process: {
    tag: string;
    code: string;
    title: string;
    body: string;
    cta: string;
    steps: { title: string; body: string; meta: string }[];
  };
  network: {
    tag: string;
    code: string;
    title: string;
    body: string;
    points: string[];
    cta: string;
  };
  memo: { tag: string; code: string; title: string; body: string; hint: string };
  blockfall: {
    tag: string;
    code: string;
    title: string;
    body: string;
    badge: string;
  };
  founder: {
    tag: string;
    code: string;
    role: string;
    p1: string;
    p2: string;
    cta: string;
  };
  inquiry: {
    eyebrow: string;
    title: string;
    body: string;
    cta: string;
    storeLink: string;
    pricingLink: string;
    aiLink: string;
    mail: string;
  };
}

export const HOME_COPY: Record<Locale, HomeCopy> = {
  en: {
    hero: {
      eyebrowTag: "Hatake IT • Nordic Technology",
      eyebrowCode: "SYS.2026 // AUTONOMOUS STUDIO",
      title:
        "Production web platforms built by the engineer you actually talk to.",
      lead: "Hatake IT is a founder-led Swedish studio. 25 live deployments — Swedish retail infrastructure, browser games and financial workspaces — all designed, shipped and maintained in-house. No account managers, no hand-offs.",
      primaryCta: "Start a project",
      secondaryCta: "See the 25 live builds",
      pricePrefix: "Fixed-scope work from 1 699 kr in the",
      priceLink: "store",
      priceSuffix: " · custom engineering from €4 000",
      brandButton: "Brand & logo",
    },
    stats: [
      { value: "25", label: "Live deployments" },
      { value: "7", label: "GlimmerFall titles" },
      { value: "5", label: "Swedish client builds" },
    ],
    rail: {
      badge: "GlimmerFall TCG // interactive cards",
      tutorialTitle: "Learn how to play GlimmerFall",
      tutorialMeta: "Free · 6 lessons · 2 min · interactive",
    },
    clients: { label: "Client production — shipped, not mockups" },
    stack: { label: "Flagship Stack //" },
    capabilities: {
      tag: "Core Engineering Stack",
      code: "6 PILLARS",
      title: "Unified Infrastructure. Zero Compromises.",
      link: "Open System Visualizer",
      cards: {
        firebase: {
          tagline: "Zero-Trust Identity & Real-Time Sync",
          description:
            "Enterprise authentication (Email/Password + Google OAuth) paired with hardened Cloud Firestore real-time document listeners and strict RBAC security rules.",
        },
        vercel: {
          tagline: "Global Edge Network & Instant Rollouts",
          description:
            "Zero-cold-start Edge Functions, ISR caching, preview environments per commit, and sub-50ms TTFB across Nordic, European, and global POPs.",
        },
        "neon-db": {
          tagline: "Serverless Postgres & pgvector",
          description:
            "Autoscaling serverless PostgreSQL over HTTP/WebSockets with Drizzle ORM type-safety, instant copy-on-write branching, and native pgvector similarity search.",
        },
        github: {
          tagline: "Automated CI/CD & Immutable Audits",
          description:
            "Strict TypeScript verification gates, automated security scanning, ephemeral preview deployments, and reproducible monorepo release pipelines.",
        },
        antigravity: {
          tagline: "Autonomous Multi-Agent Orchestration",
          description:
            "Coordinated autonomous engineering workflows, parallel subagent verification, live tool execution, and self-healing architectural pipelines.",
        },
        carbon: {
          tagline: "Frontier Reasoning & Multimodal Intelligence",
          description:
            "High-precision frontier reasoning model powering structured synthesis, complex system architecture planning, multimodal perception, and deterministic JSON tool calls.",
        },
      },
    },
    work: {
      tag: "Live Production Resume",
      code: "VERCEL EDGE",
      title: "Featured Production Deployments",
      cta: "Explore Full Vercel Portfolio",
      live: "Live",
      launch: "Launch Live Platform",
      specs: "Specs →",
      note: "",
    },
    process: {
      tag: "Engagement Model",
      code: "04 STEPS // NO HAND-OFFS",
      title: "From brief to production in four steps.",
      body: "No discovery workshops with twelve stakeholders. One written scope, one engineer, one launch date — and you can read the rate card before you send anything.",
      cta: "See fixed-scope pricing",
      steps: [
        {
          title: "Send the brief",
          body: "One paragraph is enough: what it must do, who it is for, and when you need it live. Anything confidential stays between us.",
          meta: "Same day",
        },
        {
          title: "Written scope",
          body: "You get a fixed price, the architecture, and the exact list of what is included — in writing, within one business day.",
          meta: "1 business day",
        },
        {
          title: "Build in the open",
          body: "Weekly preview links and real commits instead of status meetings. You watch the product grow and can redirect early.",
          meta: "2–6 weeks",
        },
        {
          title: "Launch & maintain",
          body: "Domain, hosting, analytics, monitoring and backups are handled. Later changes are quoted as fixed-price store items.",
          meta: "Ongoing",
        },
      ],
    },
    network: {
      tag: "Network & Sourcing",
      code: "HUNDREDS OF CONTACTS // 35+ IN CHINA",
      title: "I build software. I also know the people who build everything else.",
      body: "Over the years I have built a network of hundreds of business associates around the world — including more than 35 people in mainland China, each representing a different factory. Components, tooling, samples, private-label production, logistics: if you need something found, made or shipped, that network is often worth more than a search engine. Tell me what you need and I will tell you honestly whether I can help — and who to talk to if I cannot.",
      points: [
        "Factory-direct sourcing in mainland China through contacts I know personally",
        "Samples, tooling and private-label runs — not just a quote",
        "Supplier vetting: who actually owns the production line",
        "Logistics into Sweden and the rest of the EU",
      ],
      cta: "Ask about sourcing",
    },
    memo: {
      tag: "Founder Voice Memo",
      code: "PAST · PRESENT · FUTURE",
      title: "The story in my own voice.",
      body: "A five-part memo — childhood and Magic: The Gathering, the years he does not romanticise, recovery, and what Hatake IT is building now. Each part queues the next, and pinning keeps the player with you across every page.",
      hint: "While you listen to the founder's voice, feel free to play a game of Tetris — down below.",
    },
    blockfall: {
      tag: "Interactive // System Test",
      code: "BLOCKFALL v1.0",
      title: "Nordic Blockfall. Engineered Between Builds.",
      body: "A small, fully client-side game running on the same interaction budget as the rest of this site. Desktop uses WASD or arrow keys; touch devices get an analog stick.",
      badge: "No dependencies · 60 FPS",
    },
    founder: {
      tag: "Founder // Direct Line",
      code: "HATAKE IT",
      role: "Founder · Sweden",
      p1: "Hatake IT is a founder-led studio. Ernst-William designs, builds and ships the platforms in this portfolio himself — Next.js front ends, Firebase back ends, and the AI workflows that keep them maintained.",
      p2: "No account managers, no hand-offs. You talk directly to the person writing the code.",
      cta: "Talk to the Founder",
    },
    inquiry: {
      eyebrow: "Direct Engineering Dispatch",
      title: "Tell me what you are trying to ship.",
      body: "Send a brief and you get a written technical scoping outline from Ernst-William — the person who writes the code — within one business day.",
      cta: "Start a project",
      storeLink: "See fixed-scope pricing →",
      pricingLink: "Full rate card →",
      aiLink: "AI architectures →",
      mail: "hello@hatake.it",
    },
  },

  sv: {
    hero: {
      eyebrowTag: "Hatake IT • Nordic Technology",
      eyebrowCode: "SYS.2026 // AUTONOM STUDIO",
      title:
        "Produktionsklara webbplattformar och 3D direkt i webbläsaren — byggt av ingenjören du faktiskt pratar med.",
      lead: "Hatake IT är en grundarledd svensk studio. 25 driftsatta lösningar — svensk detaljhandelsinfrastruktur, webbläsarspel och finansiella arbetsytor — alla designade, lanserade och underhållna internt. Inga account managers, inga överlämningar.",
      primaryCta: "Starta ett projekt",
      secondaryCta: "Se de 25 live-byggena",
      pricePrefix: "Fastprisuppdrag från 1 699 kr i",
      priceLink: "butiken",
      priceSuffix: " · skräddarsydd utveckling från 4 000 €",
      brandButton: "Varumärke & logotyp",
    },
    stats: [
      { value: "25", label: "Driftsatta lösningar" },
      { value: "7", label: "GlimmerFall-titlar" },
      { value: "5", label: "Svenska kundprojekt" },
    ],
    rail: {
      badge: "GlimmerFall TCG // interaktiva kort",
      tutorialTitle: "Lär dig spela GlimmerFall",
      tutorialMeta: "Gratis · 6 lektioner · 2 min · interaktivt",
    },
    clients: { label: "Kundleveranser — driftsatta, inte mockups" },
    stack: { label: "Huvudstack //" },
    capabilities: {
      tag: "Kärnstack för utveckling",
      code: "6 PELARE",
      title: "Enad infrastruktur. Inga kompromisser.",
      link: "Öppna systemvisualiseraren",
      cards: {
        firebase: {
          tagline: "Identitet utan betrodda parter & realtidssynk",
          description:
            "Företagsautentisering (e-post/lösenord + Google OAuth) kombinerat med härdade realtidslyssnare i Cloud Firestore och strikta RBAC-säkerhetsregler.",
        },
        vercel: {
          tagline: "Globalt edge-nätverk & omedelbara utrullningar",
          description:
            "Edge Functions utan kallstart, ISR-cache, förhandsversioner per commit och TTFB under 50 ms i Norden, Europa och globalt.",
        },
        "neon-db": {
          tagline: "Serverlös Postgres & pgvector",
          description:
            "Autoskalande serverlös PostgreSQL över HTTP/WebSocket med typkontroll via Drizzle ORM, omedelbar copy-on-write-branching och inbyggd vektorsökning med pgvector.",
        },
        github: {
          tagline: "Automatiserad CI/CD & spårbara revisioner",
          description:
            "Strikta TypeScript-kontroller, automatisk säkerhetsskanning, tillfälliga förhandsversioner och reproducerbara releaseflöden.",
        },
        antigravity: {
          tagline: "Autonom orkestrering av flera agenter",
          description:
            "Koordinerade autonoma utvecklingsflöden, parallell verifiering med subagenter, verktygskörning i realtid och självläkande arkitekturpipelines.",
        },
        carbon: {
          tagline: "Frontier-resonemang & multimodal intelligens",
          description:
            "Precisionsmodell för resonemang som driver strukturerad syntes, arkitekturplanering för komplexa system, multimodal perception och deterministiska verktygsanrop i JSON.",
        },
      },
    },
    work: {
      tag: "Driftsatt produktions-CV",
      code: "VERCEL EDGE",
      title: "Utvalda produktionsmiljöer",
      cta: "Utforska hela portföljen",
      live: "Live",
      launch: "Öppna plattformen",
      specs: "Detaljer →",
      note: "Fallbeskrivningarna är skrivna på engelska.",
    },
    process: {
      tag: "Så arbetar vi",
      code: "04 STEG // INGA ÖVERLÄMNINGAR",
      title: "Från brief till produktion i fyra steg.",
      body: "Inga workshoprundor med tolv intressenter. En skriftlig avgränsning, en ingenjör, ett lanseringsdatum — och du kan läsa prislistan innan du skickar något.",
      cta: "Se fastpriserna",
      steps: [
        {
          title: "Skicka briefen",
          body: "Ett stycke räcker: vad den ska göra, för vem, och när den ska vara live. Allt konfidentiellt stannar mellan oss.",
          meta: "Samma dag",
        },
        {
          title: "Skriftlig avgränsning",
          body: "Du får fast pris, arkitektur och exakt vad som ingår — skriftligt inom en arbetsdag.",
          meta: "1 arbetsdag",
        },
        {
          title: "Byggt öppet",
          body: "Veckovisa förhandsversioner och riktiga commits i stället för statusmöten. Du ser produkten växa och kan styra om tidigt.",
          meta: "2–6 veckor",
        },
        {
          title: "Lansering & drift",
          body: "Domän, hosting, analys, övervakning och backuper sköts. Senare ändringar offereras som fastprisartiklar i butiken.",
          meta: "Löpande",
        },
      ],
    },
    network: {
      tag: "Nätverk & inköp",
      code: "HUNDRATALS KONTAKTER // 35+ I KINA",
      title: "Jag bygger programvara. Jag känner också människorna som bygger allt annat.",
      body: "Genom åren har jag byggt ett nätverk av hundratals affärskontakter över hela världen — bland dem fler än 35 personer i Fastlandskina, var och en knuten till en egen fabrik. Komponenter, verktyg, prover, private label-produktion, logistik: om du behöver något hittat, tillverkat eller skickat är det nätverket ofta värt mer än en sökmotor. Berätta vad du behöver, så säger jag ärligt om jag kan hjälpa till — och vem du ska prata med om jag inte kan.",
      points: [
        "Direktinköp från fabrik i Fastlandskina via kontakter jag känner personligen",
        "Prover, verktyg och private label-serier — inte bara en offert",
        "Leverantörskontroll: vem som faktiskt äger produktionslinjen",
        "Logistik till Sverige och övriga EU",
      ],
      cta: "Fråga om inköp",
    },
    memo: {
      tag: "Grundarens röstmemo",
      code: "DÅTID · NUTID · FRAMTID",
      title: "Berättelsen med min egen röst.",
      body: "Ett memo i fem delar — barndomen och Magic: The Gathering, åren han inte romantiserar, återhämtningen och det Hatake IT bygger nu. Varje del köar nästa, och fäster du spelaren följer den med dig mellan sidorna.",
      hint: "Medan du lyssnar på grundarens röst kan du spela en omgång Tetris — längre ner.",
    },
    blockfall: {
      tag: "Interaktivt // Systemtest",
      code: "BLOCKFALL v1.0",
      title: "Nordic Blockfall. Byggt mellan uppdragen.",
      body: "Ett litet spel som körs helt i webbläsaren, med samma interaktionsbudget som resten av sajten. Dator: WASD eller piltangenter. Touch: analog spak.",
      badge: "Inga beroenden · 60 FPS",
    },
    founder: {
      tag: "Grundare // Direktlinje",
      code: "HATAKE IT",
      role: "Grundare · Sverige",
      p1: "Hatake IT är en grundarledd studio. Ernst-William designar, bygger och driftsätter plattformarna i portföljen själv — Next.js-gränssnitt, Firebase-backends och de AI-flöden som håller dem underhållna.",
      p2: "Inga account managers, inga överlämningar. Du pratar direkt med personen som skriver koden.",
      cta: "Prata med grundaren",
    },
    inquiry: {
      eyebrow: "Direktlinje till ingenjören",
      title: "Berätta vad du försöker lansera.",
      body: "Skicka en brief och du får en skriftlig teknisk avgränsning från Ernst-William — personen som skriver koden — inom en arbetsdag.",
      cta: "Starta ett projekt",
      storeLink: "Se fastpris →",
      pricingLink: "Hela prislistan →",
      aiLink: "AI-arkitekturer →",
      mail: "hello@hatake.it",
    },
  },

  zh: {
    hero: {
      eyebrowTag: "Hatake IT • 北欧技术",
      eyebrowCode: "SYS.2026 // 自主工作室",
      title: "生产级 Web 平台与浏览器原生 3D —— 由与你直接对话的工程师亲手打造。",
      lead: "Hatake IT 是一家由创始人主导的瑞典工作室。25 个线上项目——瑞典零售基础设施、浏览器游戏与金融工作台——全部由内部设计、上线并维护。没有客户经理，没有层层转手。",
      primaryCta: "启动项目",
      secondaryCta: "查看 25 个线上项目",
      pricePrefix: "固定范围项目 1 699 克朗起，详见",
      priceLink: "商店",
      priceSuffix: " · 定制开发 4 000 欧元起",
      brandButton: "品牌与标识",
    },
    stats: [
      { value: "25", label: "线上部署" },
      { value: "7", label: "GlimmerFall 作品" },
      { value: "5", label: "瑞典客户项目" },
    ],
    rail: {
      badge: "GlimmerFall TCG // 互动卡牌",
      tutorialTitle: "学习如何游玩 GlimmerFall",
      tutorialMeta: "免费 · 6 课 · 2 分钟 · 可互动",
    },
    clients: { label: "客户生产项目 —— 已上线，而非效果图" },
    stack: { label: "旗舰技术栈 //" },
    capabilities: {
      tag: "核心工程栈",
      code: "六大支柱",
      title: "统一的基础设施，绝无妥协。",
      link: "打开系统可视化",
      cards: {
        firebase: {
          tagline: "零信任身份与实时同步",
          description:
            "企业级身份验证（邮箱/密码 + Google OAuth），配合加固的 Cloud Firestore 实时监听与严格的 RBAC 安全规则。",
        },
        vercel: {
          tagline: "全球边缘网络与即时发布",
          description:
            "无冷启动的边缘函数、ISR 缓存、每次提交的预览环境，以及在北欧、欧洲与全球节点低于 50 毫秒的 TTFB。",
        },
        "neon-db": {
          tagline: "无服务器 Postgres 与 pgvector",
          description:
            "通过 HTTP/WebSocket 提供自动伸缩的无服务器 PostgreSQL，具备 Drizzle ORM 类型安全、即时写时复制分支与原生 pgvector 相似度检索。",
        },
        github: {
          tagline: "自动化 CI/CD 与不可篡改的审计",
          description:
            "严格的 TypeScript 校验关口、自动化安全扫描、临时预览部署与可复现的发布流水线。",
        },
        antigravity: {
          tagline: "自主多智能体编排",
          description:
            "协调的自主工程流程、并行子智能体验证、实时工具执行与自愈式架构流水线。",
        },
        carbon: {
          tagline: "前沿推理与多模态智能",
          description:
            "高精度前沿推理模型，支撑结构化综合、复杂系统架构规划、多模态感知与确定性的 JSON 工具调用。",
        },
      },
    },
    work: {
      tag: "线上生产履历",
      code: "VERCEL EDGE",
      title: "精选生产部署",
      cta: "浏览完整作品集",
      live: "在线",
      launch: "打开线上平台",
      specs: "详情 →",
      note: "案例说明以英文撰写。",
    },
    process: {
      tag: "合作流程",
      code: "四步 // 无转手",
      title: "从需求到上线，只需四步。",
      body: "没有十二个利益相关方的需求研讨会。一份书面范围、一位工程师、一个上线日期——而且你在提交任何东西之前就能看到价目表。",
      cta: "查看固定范围报价",
      steps: [
        {
          title: "提交需求",
          body: "一段话就够了：它要做什么、为谁而做、什么时候需要上线。任何保密信息只留在我们之间。",
          meta: "当天",
        },
        {
          title: "书面范围",
          body: "一个工作日内，你会收到书面固定价格、架构方案，以及明确列出包含内容的清单。",
          meta: "1 个工作日",
        },
        {
          title: "公开构建",
          body: "每周预览链接和真实的提交记录，而不是状态会议。你看着产品成长，并能及早调整方向。",
          meta: "2–6 周",
        },
        {
          title: "上线与维护",
          body: "域名、托管、分析、监控与备份全部由我处理。后续改动按固定价格作为商店项目报价。",
          meta: "长期",
        },
      ],
    },
    network: {
      tag: "网络与采购",
      code: "数百位商业伙伴 // 中国 35 位以上",
      title: "我写软件，也认识那些制造其他一切的人。",
      body: "多年来，我建立起一个横跨全球、包含数百位商业伙伴的网络——其中超过 35 位在中国大陆，各自代表不同的工厂。零部件、模具、样品、贴牌生产、物流：如果你需要找到、制造或发运某样东西，这张网络往往比搜索引擎更有用。告诉我你需要什么，我会如实告诉你我能否帮上忙——如果帮不上，我也会告诉你该找谁。",
      points: [
        "通过我亲自认识的联系人，在中国大陆直接从工厂采购",
        "样品、开模与贴牌生产——不止是一份报价",
        "供应商核查：这条产线到底归谁",
        "运往瑞典及欧盟其他国家的物流",
      ],
      cta: "咨询采购",
    },
    memo: {
      tag: "创始人语音备忘",
      code: "过去 · 现在 · 未来",
      title: "用我自己的声音讲述。",
      body: "一份五部分的语音备忘——童年与万智牌、那些他不愿美化的岁月、康复，以及 Hatake IT 正在建造的东西。每一部分会自动接续下一部分；固定播放器后，它会跟随你浏览整个网站。",
      hint: "在聆听创始人声音的同时，不妨在下方玩一局俄罗斯方块。",
    },
    blockfall: {
      tag: "互动 // 系统测试",
      code: "BLOCKFALL v1.0",
      title: "Nordic Blockfall。在两个项目之间写成。",
      body: "一个完全在客户端运行的小游戏，与网站其余部分共享同一套交互预算。桌面端使用 WASD 或方向键，触屏设备配有模拟摇杆。",
      badge: "无依赖 · 60 FPS",
    },
    founder: {
      tag: "创始人 // 直通线",
      code: "HATAKE IT",
      role: "创始人 · 瑞典",
      p1: "Hatake IT 是一家由创始人主导的工作室。Ernst-William 亲自设计、构建并上线作品集中的每个平台——Next.js 前端、Firebase 后端，以及维持它们运转的 AI 工作流。",
      p2: "没有客户经理，没有转手。你直接与写代码的人对话。",
      cta: "联系创始人",
    },
    inquiry: {
      eyebrow: "直通工程线",
      title: "告诉我你想把什么做出来。",
      body: "提交需求简报，一个工作日内你会收到 Ernst-William——也就是写代码的人——给出的书面技术方案与范围界定。",
      cta: "启动项目",
      storeLink: "查看固定范围报价 →",
      pricingLink: "完整价目表 →",
      aiLink: "AI 架构 →",
      mail: "hello@hatake.it",
    },
  },
};
