import type { Locale } from "./locales";

export interface CapabilityDetailCopy {
  tagline: string;
  layer: string;
  metric: string;
  description: string;
  deepDive: string;
}

export interface FlowNodeCopy {
  title: string;
  subtitle: string;
  summary: string;
  latencyBadge: string;
}

export interface CapabilitiesCopy {
  eyebrowTag: string;
  eyebrowCode: string;
  title: string;
  leadBefore: string;
  leadStack: string;
  leadAfter: string;
  tutorialCta: string;
  courseTag: string;
  courseMeta: string;
  courseTitle: string;
  courseBody: string;
  courseStart: string;
  courseMetaLine: string;
  protocolsHeading: string;
  flowTag: string;
  flowCode: string;
  flowTitle: string;
  flowBody: string;
  activeNode: string;
  slaTarget: string;
  downstream: string;
  terminalCommit: string;
  deployCta: string;
  capabilities: Record<string, CapabilityDetailCopy>;
  flow: Record<string, FlowNodeCopy>;
}

export const CAPABILITIES_COPY: Record<Locale, CapabilitiesCopy> = {
  en: {
    eyebrowTag: "Infrastructure & Flagship Stack",
    eyebrowCode: "RESILIENT NORDIC SYSTEMS",
    title: "Six Synchronized Pillars. One Cohesive Engineering Fabric.",
    leadBefore: "How the Hatake IT engineering team fuses",
    leadStack: "Firebase, Vercel, Neon DB, GitHub, Antigravity, and Gemini",
    leadAfter:
      "into fault-tolerant, edge-native systems. Every layer below is meant to be touched, not just read — and yes, we can make anything interactive, this page included.",
    tutorialCta: "Learn how to play GlimmerFall · 6 lessons",
    courseTag: "GlimmerFall TCG // Introductory Course",
    courseMeta: "Free · 6 lessons · 2 min",
    courseTitle: "Learn how to play GlimmerFall.",
    courseBody:
      "The intro course we ship with every build: read the deck, deploy the six pillars, trace a live request, then inspect a card full-screen. Nothing here is a static screenshot — every lesson is something you actually touch.",
    courseStart: "Start the 2-minute tutorial",
    courseMetaLine: "Lesson 1 of 6 · fullscreen on mobile & tablet",
    protocolsHeading: "Protocols & Tooling Standards",
    flowTag: "Interactive System-Architecture Visualizer",
    flowCode: "END-TO-END DATA FLOW",
    flowTitle:
      "How Client Apps, Edge Compute, Autonomous Agents & Databases Connect",
    flowBody:
      "Select any architectural tier below to trace live request routing, authentication verification, parallel agent execution, and database persistence.",
    activeNode: "ACTIVE ARCHITECTURE NODE //",
    slaTarget: "SLA Target:",
    downstream: "Downstream Links:",
    terminalCommit: "Immutable ACID & Vector Storage Commit",
    deployCta: "Deploy On This Stack",
    capabilities: {
      firebase: {
        tagline: "Zero-Trust Identity & Real-Time Sync",
        layer: "Auth & Realtime State Layer",
        metric: "< 40ms Token Verification",
        description:
          "Enterprise authentication (Email/Password + Google OAuth) paired with hardened Cloud Firestore real-time document listeners and strict RBAC security rules.",
        deepDive:
          "Every protected admin surface and live collaborative state channel leverages modular Firebase v11 tree-shaken bundles, atomic Firestore transactions, and zero-PII-leakage security validators.",
      },
      vercel: {
        tagline: "Global Edge Network & Instant Rollouts",
        layer: "Edge Compute & CDN Layer",
        metric: "99.99% Global Edge SLA",
        description:
          "Zero-cold-start Edge Functions, ISR caching, preview environments per commit, and sub-50ms TTFB across Nordic, European, and global POPs.",
        deepDive:
          "Our Next.js App Router deployments exploit streaming React Server Components, dynamic bundle splitting, and Edge Middleware to deliver tactile native-app speed across dozens of production domains.",
      },
      "neon-db": {
        tagline: "Serverless Postgres & pgvector",
        layer: "Relational & Vector Data Layer",
        metric: "Instant DB Branching",
        description:
          "Autoscaling serverless PostgreSQL over HTTP/WebSockets with Drizzle ORM type-safety, instant copy-on-write branching, and native pgvector similarity search.",
        deepDive:
          "Neon DB powers Hatake IT's relational transactional workloads and private RAG embedding indexes, scaling down to zero during quiet windows and bursting instantaneously under traffic spikes.",
      },
      github: {
        tagline: "Automated CI/CD & Immutable Audits",
        layer: "Source & Governance Layer",
        metric: "100% Verified Builds",
        description:
          "Strict TypeScript verification gates, automated security scanning, ephemeral preview deployments, and reproducible monorepo release pipelines.",
        deepDive:
          "All Hatake IT engineering deliverables pass deterministic build, lint, schema-check, and security-rule validation pipelines prior to atomic production promotion.",
      },
      antigravity: {
        tagline: "Autonomous Multi-Agent Orchestration",
        layer: "Agentic Engineering Layer",
        metric: "Parallel agent runs, per task",
        description:
          "Coordinated autonomous engineering workflows, parallel subagent verification, live tool execution, and self-healing architectural pipelines.",
        deepDive:
          "Hatake IT utilizes Antigravity to orchestrate multi-step code synthesis, automated security red-teaming, schema migrations, and parallel end-to-end verification loops.",
      },
      carbon: {
        tagline: "Frontier Reasoning & Multimodal Intelligence",
        layer: "Cognitive Model Core",
        metric: "Deep Reasoning Synthesis",
        description:
          "High-precision frontier reasoning model powering structured synthesis, complex system architecture planning, multimodal perception, and deterministic JSON tool calls.",
        deepDive:
          "Paired with Antigravity orchestration, Gemini acts as the cognitive engine behind Hatake IT's enterprise RAG assistants, autonomous operations agents, and low-latency structured inference APIs.",
      },
    },
    flow: {
      "client-mesh": {
        title: "Mobile-First Spatial Client",
        subtitle: "Next.js App Router + React Three Fiber",
        summary:
          "Touch-optimized 375px+ responsive UI with 60fps WebGL shaders, optimistic UI transitions, and progressive streaming boundaries.",
        latencyBadge: "16.6ms frame budget",
      },
      "vercel-edge": {
        title: "Vercel Serverless & Edge Compute",
        subtitle: "Global Routing & Streaming APIs",
        summary:
          "Zero-cold-start Edge route handlers authenticate requests, stream AI tokens via SSE, and enforce rate-limits close to Nordic & global users.",
        latencyBadge: "< 35ms global TTFB",
      },
      "firebase-realtime": {
        title: "Firebase Identity & Live Sync",
        subtitle: "OAuth / Email Auth + Cloud Firestore",
        summary:
          "Cryptographic JWT verification, Google Sign-In & Email/Password access control, and real-time document snapshots protected by strict schema validators.",
        latencyBadge: "Real-time WebSocket push",
      },
      "antigravity-carbon": {
        title: "Antigravity + Gemini Cognitive Core",
        subtitle: "Autonomous Multi-Agent Execution",
        summary:
          "Orchestrates specialized agents for RAG retrieval, deterministic tool invocation, multimodal synthesis, and automated business workflows.",
        latencyBadge: "Parallel agent fan-out",
      },
      "neon-postgres": {
        title: "Neon Serverless Postgres + pgvector",
        subtitle: "Transactional & Vector Persistence",
        summary:
          "Type-safe relational storage combined with HNSW vector embeddings for source-attributed semantic search and instant database branching.",
        latencyBadge: "Sub-10ms HNSW lookup",
      },
    },
  },

  sv: {
    eyebrowTag: "Infrastruktur & huvudstack",
    eyebrowCode: "ROBUSTA NORDISKA SYSTEM",
    title: "Sex synkroniserade pelare. En sammanhållen utvecklingsplattform.",
    leadBefore: "Hur Hatake IT:s ingenjörsteam fogar samman",
    leadStack: "Firebase, Vercel, Neon DB, GitHub, Antigravity och Gemini",
    leadAfter:
      "till feltoleranta, edge-native system. Varje lager nedan är tänkt att användas, inte bara läsas — och ja, vi kan göra vad som helst interaktivt, den här sidan inräknad.",
    tutorialCta: "Lär dig spela GlimmerFall · 6 lektioner",
    courseTag: "GlimmerFall TCG // Introduktionskurs",
    courseMeta: "Gratis · 6 lektioner · 2 min",
    courseTitle: "Lär dig spela GlimmerFall.",
    courseBody:
      "Introduktionskursen vi levererar med varje bygge: läs leken, driftsätt de sex pelarna, följ en live-förfrågan och inspektera sedan ett kort i fullskärm. Inget här är en statisk skärmbild — varje lektion är något du faktiskt använder.",
    courseStart: "Starta 2-minutersguiden",
    courseMetaLine: "Lektion 1 av 6 · fullskärm på mobil & surfplatta",
    protocolsHeading: "Protokoll & verktygsstandard",
    flowTag: "Interaktiv systemarkitektur-visualiserare",
    flowCode: "DATAFLÖDE ÄNDA TILL ÄNDA",
    flowTitle:
      "Hur klientappar, edge-beräkning, autonoma agenter och databaser hänger ihop",
    flowBody:
      "Välj ett arkitekturlager nedan för att följa dirigering av förfrågningar, verifiering av autentisering, parallell agentkörning och databaslagring.",
    activeNode: "AKTIV ARKITEKTURNOD //",
    slaTarget: "SLA-mål:",
    downstream: "Nedströmslänkar:",
    terminalCommit: "Immutable ACID- & vektorlager-commit",
    deployCta: "Bygg på den här stacken",
    capabilities: {
      firebase: {
        tagline: "Identitet utan betrodda parter & realtidssynk",
        layer: "Lager för autentisering & realtidstillstånd",
        metric: "< 40 ms tokenverifiering",
        description:
          "Företagsautentisering (e-post/lösenord + Google OAuth) kombinerat med härdade realtidslyssnare i Cloud Firestore och strikta RBAC-säkerhetsregler.",
        deepDive:
          "Varje skyddad adminyta och live-kanal för samarbetstillstånd använder modulära, tree-shakade Firebase v11-paket, atomära Firestore-transaktioner och säkerhetsvaliderare utan läckage av personuppgifter.",
      },
      vercel: {
        tagline: "Globalt edge-nätverk & omedelbara utrullningar",
        layer: "Lager för edge-beräkning & CDN",
        metric: "99,99% global edge-SLA",
        description:
          "Edge Functions utan kallstart, ISR-cache, förhandsversioner per commit och TTFB under 50 ms i Norden, Europa och globalt.",
        deepDive:
          "Våra Next.js App Router-deployer använder strömmande React Server Components, dynamisk bundle-uppdelning och Edge Middleware för att ge inbyggd appkänsla på dussintals produktionsdomäner.",
      },
      "neon-db": {
        tagline: "Serverlös Postgres & pgvector",
        layer: "Lager för relations- & vektordata",
        metric: "Omedelbar databasbranchning",
        description:
          "Autoskalande serverlös PostgreSQL över HTTP/WebSocket med typkontroll via Drizzle ORM, omedelbar copy-on-write-branchning och inbyggd vektorsökning med pgvector.",
        deepDive:
          "Neon DB driver Hatake IT:s relationella transaktionslaster och privata RAG-embeddingindex — skalar ner till noll i lugna perioder och växer direkt vid trafiktoppar.",
      },
      github: {
        tagline: "Automatiserad CI/CD & spårbara revisioner",
        layer: "Lager för källkod & styrning",
        metric: "100% verifierade byggen",
        description:
          "Strikta TypeScript-kontroller, automatisk säkerhetsskanning, tillfälliga förhandsversioner och reproducerbara releaseflöden för monorepot.",
        deepDive:
          "Alla Hatake IT:s leveranser passerar deterministiska pipelines för bygge, lint, schemakontroll och säkerhetsregler innan de befordras till produktion.",
      },
      antigravity: {
        tagline: "Autonom orkestrering av flera agenter",
        layer: "Lager för agentbaserad utveckling",
        metric: "Parallella agentkörningar, per uppgift",
        description:
          "Koordinerade autonoma utvecklingsflöden, parallell verifiering med subagenter, verktygskörning i realtid och självläkande arkitekturpipelines.",
        deepDive:
          "Hatake IT använder Antigravity för att orkestrera kodgenerering i flera steg, automatisk säkerhetsgranskning, schemamigreringar och parallella verifieringsloopar.",
      },
      carbon: {
        tagline: "Frontier-resonemang & multimodal intelligens",
        layer: "Kognitiv modellkärna",
        metric: "Djup resonemangssyntes",
        description:
          "Precisionsmodell för resonemang som driver strukturerad syntes, arkitekturplanering för komplexa system, multimodal perception och deterministiska verktygsanrop i JSON.",
        deepDive:
          "Tillsammans med Antigravity är Gemini den kognitiva motorn bakom Hatake IT:s RAG-assistenter för företag, autonoma driftsagenter och latenskänsliga API:er för strukturerad inferens.",
      },
    },
    flow: {
      "client-mesh": {
        title: "Mobilanpassad spatial klient",
        subtitle: "Next.js App Router + React Three Fiber",
        summary:
          "Touchoptimerat responsivt gränssnitt från 375 px med WebGL-shaders i 60 fps, optimistiska övergångar och progressiva strömningsgränser.",
        latencyBadge: "16,6 ms rambudget",
      },
      "vercel-edge": {
        title: "Vercel serverlös & edge-beräkning",
        subtitle: "Global dirigering & strömmande API:er",
        summary:
          "Edge-routhanterare utan kallstart autentiserar förfrågningar, strömmar AI-tokens via SSE och upprätthåller hastighetsgränser nära nordiska och globala användare.",
        latencyBadge: "< 35 ms global TTFB",
      },
      "firebase-realtime": {
        title: "Firebase-identitet & livesynk",
        subtitle: "OAuth / e-postautentisering + Cloud Firestore",
        summary:
          "Kryptografisk JWT-verifiering, Google-inloggning och åtkomstkontroll med e-post/lösenord samt dokumentögonblicksbilder i realtid skyddade av strikta schemavaliderare.",
        latencyBadge: "Push via WebSocket i realtid",
      },
      "antigravity-carbon": {
        title: "Antigravity + Gemini kognitiv kärna",
        subtitle: "Autonom körning med flera agenter",
        summary:
          "Orkestrerar specialiserade agenter för RAG-hämtning, deterministiska verktygsanrop, multimodal syntes och automatiserade affärsflöden.",
        latencyBadge: "Parallell agentutskalning",
      },
      "neon-postgres": {
        title: "Neon serverlös Postgres + pgvector",
        subtitle: "Transaktionell & vektorbaserad lagring",
        summary:
          "Typsäker relationslagring kombinerat med HNSW-vektorembeddings för källhänvisad semantisk sökning och omedelbar databasbranchning.",
        latencyBadge: "HNSW-sökning under 10 ms",
      },
    },
  },

  zh: {
    eyebrowTag: "基础设施与旗舰技术栈",
    eyebrowCode: "稳健的北欧系统",
    title: "六大同步支柱，一套统一的工程体系。",
    leadBefore: "Hatake IT 工程团队如何将",
    leadStack: "Firebase、Vercel、Neon DB、GitHub、Antigravity 与 Gemini",
    leadAfter:
      "融合为容错、边缘原生的系统。下面每一层都值得上手体验，而不只是阅读 —— 是的，我们可以把任何东西做成互动式的，包括本页。",
    tutorialCta: "学习如何游玩 GlimmerFall · 6 课",
    courseTag: "GlimmerFall TCG // 入门课程",
    courseMeta: "免费 · 6 课 · 2 分钟",
    courseTitle: "学习如何游玩 GlimmerFall。",
    courseBody:
      "我们随每个项目一起交付的入门课程：读懂牌组、部署六大支柱、追踪一次实时请求，然后全屏查看一张卡牌。这里没有静态截图 —— 每一课都需要你亲手操作。",
    courseStart: "开始 2 分钟教程",
    courseMetaLine: "第 1 课，共 6 课 · 手机与平板全屏体验",
    protocolsHeading: "协议与工具体系",
    flowTag: "交互式系统架构可视化",
    flowCode: "端到端数据流",
    flowTitle: "客户端应用、边缘计算、自主智能体与数据库如何连接",
    flowBody:
      "选择下方任一架构层级，追踪实时请求路由、身份验证、并行智能体执行与数据库持久化。",
    activeNode: "当前架构节点 //",
    slaTarget: "SLA 目标：",
    downstream: "下游链路：",
    terminalCommit: "不可篡改的 ACID 与向量存储提交",
    deployCta: "在此技术栈上构建",
    capabilities: {
      firebase: {
        tagline: "零信任身份与实时同步",
        layer: "身份验证与实时状态层",
        metric: "< 40 毫秒令牌验证",
        description:
          "企业级身份验证（邮箱/密码 + Google OAuth），配合加固的 Cloud Firestore 实时文档监听与严格的 RBAC 安全规则。",
        deepDive:
          "每个受保护的管理界面与实时协作状态通道都采用模块化 tree-shaking 的 Firebase v11 包、原子化 Firestore 事务，以及零个人数据泄漏的安全校验器。",
      },
      vercel: {
        tagline: "全球边缘网络与即时发布",
        layer: "边缘计算与 CDN 层",
        metric: "99.99% 全球边缘 SLA",
        description:
          "无冷启动的边缘函数、ISR 缓存、每次提交的预览环境，以及在北欧、欧洲与全球节点低于 50 毫秒的 TTFB。",
        deepDive:
          "我们的 Next.js App Router 部署利用流式 React Server Components、动态分包与 Edge Middleware，在数十个生产域名上提供接近原生应用的顺滑速度。",
      },
      "neon-db": {
        tagline: "无服务器 Postgres 与 pgvector",
        layer: "关系与向量数据层",
        metric: "即时数据库分支",
        description:
          "通过 HTTP/WebSocket 提供自动伸缩的无服务器 PostgreSQL，具备 Drizzle ORM 类型安全、即时写时复制分支与原生 pgvector 相似度检索。",
        deepDive:
          "Neon DB 承载 Hatake IT 的关系型事务负载与私有 RAG 嵌入索引 —— 空闲时缩容至零，流量高峰时瞬间扩容。",
      },
      github: {
        tagline: "自动化 CI/CD 与不可篡改的审计",
        layer: "源码与治理层",
        metric: "100% 验证构建",
        description:
          "严格的 TypeScript 校验关口、自动化安全扫描、临时预览部署与可复现的 monorepo 发布流水线。",
        deepDive:
          "所有 Hatake IT 交付物在原子化上线前，都会通过确定性的构建、代码检查、schema 校验与安全规则验证流水线。",
      },
      antigravity: {
        tagline: "自主多智能体编排",
        layer: "智能体工程层",
        metric: "10 倍工程效率",
        description:
          "协调的自主工程流程、并行子智能体验证、实时工具执行与自愈式架构流水线。",
        deepDive:
          "Hatake IT 使用 Antigravity 编排多步代码生成、自动化安全红队测试、schema 迁移与并行端到端验证循环。",
      },
      carbon: {
        tagline: "前沿推理与多模态智能",
        layer: "认知模型核心",
        metric: "深度推理综合",
        description:
          "高精度前沿推理模型，支撑结构化综合、复杂系统架构规划、多模态感知与确定性的 JSON 工具调用。",
        deepDive:
          "与 Antigravity 编排配合，Gemini 是 Hatake IT 企业级 RAG 助手、自主运营智能体与低延迟结构化推理 API 的认知引擎。",
      },
    },
    flow: {
      "client-mesh": {
        title: "移动优先的空间客户端",
        subtitle: "Next.js App Router + React Three Fiber",
        summary:
          "面向触控优化的 375px+ 响应式界面，60fps WebGL 着色器、乐观 UI 过渡与渐进式流式边界。",
        latencyBadge: "16.6 毫秒帧预算",
      },
      "vercel-edge": {
        title: "Vercel 无服务器与边缘计算",
        subtitle: "全局路由与流式 API",
        summary:
          "无冷启动的边缘路由处理器负责验证请求、通过 SSE 流式传输 AI token，并在接近北欧与全球用户的位置实施限流。",
        latencyBadge: "< 35 毫秒全球 TTFB",
      },
      "firebase-realtime": {
        title: "Firebase 身份与实时同步",
        subtitle: "OAuth / 邮箱验证 + Cloud Firestore",
        summary:
          "加密 JWT 验证、Google 登录与邮箱/密码访问控制，以及由严格 schema 校验器保护的实时文档快照。",
        latencyBadge: "实时 WebSocket 推送",
      },
      "antigravity-carbon": {
        title: "Antigravity + Gemini 认知核心",
        subtitle: "自主多智能体执行",
        summary:
          "编排专用智能体，负责 RAG 检索、确定性工具调用、多模态综合与自动化业务流程。",
        latencyBadge: "并行智能体扇出",
      },
      "neon-postgres": {
        title: "Neon 无服务器 Postgres + pgvector",
        subtitle: "事务与向量持久化",
        summary:
          "类型安全的关系存储结合 HNSW 向量嵌入，支持带来源标注的语义检索与即时数据库分支。",
        latencyBadge: "低于 10 毫秒 HNSW 检索",
      },
    },
  },
};
