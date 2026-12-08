export type PortfolioCategory =
  | "E-Commerce"
  | "Gaming & 3D"
  | "SaaS & Finance"
  | "Hospitality & Brands";

export const PORTFOLIO_CATEGORIES: ("All" | PortfolioCategory)[] = [
  "All",
  "E-Commerce",
  "Gaming & 3D",
  "SaaS & Finance",
  "Hospitality & Brands",
];

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  category: PortfolioCategory;
  url: string;
  summary: string;
  architecture: string;
  metrics: string;
  tags: string[];
  imageUrl?: string;
  featured: boolean;
  visible: boolean;
  createdAt?: string;
}

/**
 * Pre-seeded live Vercel & production web deployments engineered by
 * The Hatake IT Engineering Team.
 */
export const INITIAL_PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: "hatake-eu",
    slug: "hatake-eu",
    title: "Hatake.eu — Pan-European Commerce Ecosystem",
    category: "E-Commerce",
    url: "https://www.hatake.eu",
    summary:
      "High-velocity European collectibles and specialty retail storefront with real-time stock synchronization, multi-currency checkout, and instant catalog search.",
    architecture:
      "Engineered by Hatake IT on Next.js App Router, Vercel Edge CDN, Firebase Authentication, Cloud Firestore real-time inventory sync, and serverless PostgreSQL analytics.",
    metrics: "Sub-45ms Edge Catalog TTFB",
    tags: ["Next.js", "Vercel", "Firebase", "Neon DB", "TypeScript"],
    featured: true,
    visible: true,
  },
  {
    id: "glimmerfall-tcg",
    slug: "glimmerfall-tcg",
    title: "GlimmerFall TCG — Interactive Trading Card Platform",
    category: "Gaming & 3D",
    url: "https://www.glimmerfalltcg.com",
    summary:
      "Flagship digital collectible card game hub featuring holographic 3D card shaders, real-time deck construction, and competitive ecosystem telemetry.",
    architecture:
      "Engineered by The Hatake IT Engineering Team with React Three Fiber custom foil shaders, Framer Motion physics transitions, Next.js streaming routes, and Vercel Edge delivery.",
    metrics: "60fps Holographic WebGL Shaders",
    tags: ["3D Animations", "Next.js", "Vercel", "Framer Motion", "Firebase"],
    featured: true,
    visible: true,
  },
  {
    id: "hatake-b2b-shop",
    slug: "hatake-b2b-shop",
    title: "Hatake B2B — Intelligent Wholesale Distribution Portal",
    category: "E-Commerce",
    url: "https://b2b.hatake.shop",
    summary:
      "Automated B2B ordering portal with dynamic volume-tier pricing calculators, real-time warehouse allocation, and instant invoice workflows.",
    architecture:
      "Built by Hatake IT combining Next.js Server Actions, Neon DB relational pricing matrices, Firebase role-gated merchant authentication, and automated webhook pipelines.",
    metrics: "Automated Tiered Pricing Engine",
    tags: ["Next.js", "Neon DB", "Firebase", "Vercel", "B2B Automation"],
    featured: true,
    visible: true,
  },
  {
    id: "glimmerfall-online",
    slug: "glimmerfall-online",
    title: "GlimmerFall Online — Unified Universe Portal",
    category: "Gaming & 3D",
    url: "https://www.glimmerfall.online",
    summary:
      "Cross-title portal uniting the GlimmerFall gaming ecosystem with shared account progression, world lore indexing, and live realm status.",
    architecture:
      "Engineered by Hatake IT using Next.js multi-zone routing, shared Firebase authentication tokens, and spatial motion choreography on Vercel.",
    metrics: "Cross-Domain Unified Identity",
    tags: ["Next.js", "Firebase", "Vercel", "Framer Motion"],
    featured: false,
    visible: true,
  },
  {
    id: "crypts-glimmerfall",
    slug: "crypts-glimmerfall",
    title: "Crypts of GlimmerFall — Procedural Dungeon Crawler",
    category: "Gaming & 3D",
    url: "https://www.crypts.glimmerfall.online",
    summary:
      "Browser-native tactical dungeon crawler with procedural chamber generation, real-time lighting effects, and persistent cloud save states.",
    architecture:
      "Built by The Hatake IT Engineering Team with WebGL canvas rendering, deterministic procedural seed engines, and low-latency cloud state persistence on Vercel.",
    metrics: "Zero-Install 60fps Browser RPG",
    tags: ["3D Animations", "WebGL", "Vercel", "TypeScript"],
    featured: false,
    visible: true,
  },
  {
    id: "jrpg-glimmerfall",
    slug: "jrpg-glimmerfall",
    title: "GlimmerFall JRPG — Turn-Based Tactical Web Engine",
    category: "Gaming & 3D",
    url: "https://www.jrpg.glimmerfall.online",
    summary:
      "Narrative turn-based JRPG running natively in mobile and desktop browsers with party combat mechanics, skill trees, and responsive touch controls.",
    architecture:
      "Engineered by Hatake IT using modular state machines, hardware-accelerated sprite/canvas layers, and instant Vercel global asset caching.",
    metrics: "Mobile-First Touch Combat UI",
    tags: ["Next.js", "Vercel", "Game Engine", "Framer Motion"],
    featured: false,
    visible: true,
  },
  {
    id: "idle-glimmerfall",
    slug: "idle-glimmerfall",
    title: "GlimmerFall Idle — Autonomous Progression RPG",
    category: "Gaming & 3D",
    url: "https://www.idle.glimmerfall.online",
    summary:
      "High-retention incremental RPG featuring offline delta-time simulation, crafting loops, and cloud-synchronized progression.",
    architecture:
      "Engineered by Hatake IT with deterministic tick simulation workers, reactive UI telemetry, and cloud save synchronization deployed on Vercel.",
    metrics: "Deterministic Offline Tick Engine",
    tags: ["Next.js", "Vercel", "Firebase", "TypeScript"],
    featured: false,
    visible: true,
  },
  {
    id: "manga-glimmerfall",
    slug: "manga-glimmerfall",
    title: "GlimmerFall Manga — Digital Serialization Reader",
    category: "Gaming & 3D",
    url: "https://www.manga.glimmerfall.online",
    summary:
      "Mobile-first vertical and page-turn digital manga platform with predictive panel preloading and chapter bookmarking.",
    architecture:
      "Built by Hatake IT utilizing Next.js progressive image pipelines, gesture-driven mobile navigation, and global edge media caching.",
    metrics: "Zero-Latency Panel Preloading",
    tags: ["Next.js", "Vercel", "Edge Media", "Mobile UX"],
    featured: false,
    visible: true,
  },
  {
    id: "hatake-social",
    slug: "hatake-social",
    title: "Hatake Social — Real-Time Community & Creator Graph",
    category: "SaaS & Finance",
    url: "https://www.hatake.social",
    summary:
      "Real-time social feed, threaded discussions, and community coordination platform built for high-concurrency mobile engagement.",
    architecture:
      "Engineered by Hatake IT on Next.js App Router, Firebase Authentication, Cloud Firestore real-time streams, and optimistic Framer Motion UI updates.",
    metrics: "Real-Time Live Feed Streams",
    tags: ["Firebase", "Firestore", "Next.js", "Vercel"],
    featured: false,
    visible: true,
  },
  {
    id: "kampabo-se",
    slug: "kampabo-se",
    title: "Kämpabo — Nordic Property & Housing Intelligence",
    category: "SaaS & Finance",
    url: "https://www.kampabo.se",
    summary:
      "Swedish housing discovery and property intelligence platform featuring structured filtering, regional market telemetry, and clean Nordic UX.",
    architecture:
      "Engineered by Hatake IT with Next.js Server Components, indexed relational search on Neon DB, and instant dynamic routing on Vercel.",
    metrics: "Indexed Regional Property Search",
    tags: ["Next.js", "Neon DB", "Vercel", "TypeScript"],
    featured: false,
    visible: true,
  },
  {
    id: "ouryie-ai",
    slug: "ouryie-ai",
    title: "Ouryie AI — Autonomous Multimodal Knowledge Workspace",
    category: "SaaS & Finance",
    url: "https://ouryie.vercel.app",
    summary:
      "Streaming AI assistant and agentic document analysis workspace powered by frontier reasoning models and semantic retrieval.",
    architecture:
      "Built by Hatake IT leveraging Carbon reasoning pipelines, Antigravity workflow design, Neon pgvector retrieval, and Vercel Edge SSE streaming.",
    metrics: "< 180ms First-Token AI Stream",
    tags: ["Carbon", "Antigravity", "Neon DB", "Vercel Edge"],
    featured: false,
    visible: true,
  },
  {
    id: "finhud",
    slug: "finhud",
    title: "Finhud — Executive Financial Telemetry HUD",
    category: "SaaS & Finance",
    url: "https://finhud.vercel.app",
    summary:
      "Real-time financial analytics cockpit delivering KPI forecasting, variance alerts, and multi-portfolio data visualization.",
    architecture:
      "Engineered by Hatake IT using Next.js streaming dashboards, Neon PostgreSQL aggregation queries, and responsive mobile-to-widescreen data grids.",
    metrics: "Real-Time KPI Aggregation",
    tags: ["Next.js", "Neon DB", "Vercel", "Analytics"],
    featured: false,
    visible: true,
  },
  {
    id: "krona-flow",
    slug: "krona-flow",
    title: "Krona Flow — Nordic Cashflow & Treasury Analytics",
    category: "SaaS & Finance",
    url: "https://krona-flow-emergent.vercel.app",
    summary:
      "Automated liquidity modeling and Nordic multi-currency cashflow forecasting suite for modern finance operations.",
    architecture:
      "Built by The Hatake IT Engineering Team with TypeScript financial modeling engines, Next.js App Router, and serverless PostgreSQL persistence.",
    metrics: "Multi-Currency Runway Modeling",
    tags: ["Next.js", "TypeScript", "Neon DB", "Vercel"],
    featured: false,
    visible: true,
  },
  {
    id: "xeotrack",
    slug: "xeotrack",
    title: "XeoTrack — Fleet & Operational Telemetry SaaS",
    category: "SaaS & Finance",
    url: "https://xeotrack.vercel.app",
    summary:
      "Operational asset tracking and status monitoring platform with live event timelines and mobile field-ready controls.",
    architecture:
      "Engineered by Hatake IT combining real-time Firebase state listeners, Next.js dashboard routes, and responsive glassmorphic telemetry cards.",
    metrics: "Live Operational Event Sync",
    tags: ["Firebase", "Next.js", "Vercel", "Telemetry"],
    featured: false,
    visible: true,
  },
  {
    id: "samstyre",
    slug: "samstyre",
    title: "Samstyre — Digital Governance & Board Workflow Suite",
    category: "SaaS & Finance",
    url: "https://samstyre.vercel.app",
    summary:
      "Nordic governance and organizational decision-making platform with structured proposals, audit trails, and role-gated workspaces.",
    architecture:
      "Engineered by Hatake IT using role-based Firebase Auth, immutable audit records, and clean accessible typography.",
    metrics: "Cryptographic Audit Trail UX",
    tags: ["Next.js", "Firebase", "Vercel", "Governance"],
    featured: false,
    visible: true,
  },
  {
    id: "euryx",
    slug: "euryx",
    title: "Euryx — Enterprise Data & Predictive Intelligence",
    category: "SaaS & Finance",
    url: "https://euryx.vercel.app",
    summary:
      "Modular enterprise intelligence interface connecting structured data pipelines with AI-assisted executive summaries.",
    architecture:
      "Built by Hatake IT on Next.js, Carbon structured inference schemas, Neon DB, and Vercel serverless compute.",
    metrics: "Structured JSON AI Synthesis",
    tags: ["Carbon", "Next.js", "Neon DB", "Vercel"],
    featured: false,
    visible: true,
  },
  {
    id: "seedslingers",
    slug: "seedslingers",
    title: "Seedslingers — Competitive Web Deckbuilder Arena",
    category: "Gaming & 3D",
    url: "https://seedslingers.vercel.app",
    summary:
      "Fast-paced browser tactical card battler with animated board states, synergy calculators, and mobile touch drag-and-drop.",
    architecture:
      "Engineered by Hatake IT with Framer Motion layout animations, deterministic combat resolution, and Vercel global edge hosting.",
    metrics: "Zero-Jank Touch Card Physics",
    tags: ["Framer Motion", "Next.js", "Vercel", "Gaming"],
    featured: false,
    visible: true,
  },
  {
    id: "aethelgard",
    slug: "aethelgard",
    title: "Aethelgard — Interactive 3D World Atlas & Lore Engine",
    category: "Gaming & 3D",
    url: "https://aethelgard-eight.vercel.app",
    summary:
      "Immersive spatial lore atlas and realm explorer blending 3D visual depth with interconnected worldbuilding archives.",
    architecture:
      "Built by Hatake IT using Three.js spatial cameras, Next.js dynamic routes, and GPU-optimized WebGL lighting.",
    metrics: "Interactive Spatial Camera Rig",
    tags: ["3D Animations", "Three.js", "Next.js", "Vercel"],
    featured: false,
    visible: true,
  },
  {
    id: "hatakedex",
    slug: "hatakedex",
    title: "HatakeDex — High-Speed Collectible Indexing Engine",
    category: "Gaming & 3D",
    url: "https://hatakedex.vercel.app",
    summary:
      "Instant client-and-edge searchable database for thousands of collectible game cards, metadata variants, and collection checklists.",
    architecture:
      "Engineered by Hatake IT with virtualized mobile grids, sub-10ms filter pipelines, and persistent cloud collection syncing.",
    metrics: "10,000+ Asset Instant Filter",
    tags: ["Next.js", "Vercel", "Search Engine", "TypeScript"],
    featured: false,
    visible: true,
  },
  {
    id: "premiumleaf",
    slug: "premiumleaf",
    title: "PremiumLeaf — Specialty Botanical D2C Storefront",
    category: "E-Commerce",
    url: "https://premiumleaf.vercel.app",
    summary:
      "Refined direct-to-consumer botanical commerce experience featuring guided product discovery, subscription tiers, and mobile one-thumb checkout.",
    architecture:
      "Built by Hatake IT on Next.js App Router with conversion-focused mobile layouts, edge-cached product pages, and headless cart state.",
    metrics: "99 Lighthouse Performance Score",
    tags: ["Next.js", "Vercel", "Headless Commerce", "Tailwind"],
    featured: false,
    visible: true,
  },
  {
    id: "mistpen",
    slug: "mistpen",
    title: "Mistpen — Precision Hardware D2C Flagship",
    category: "E-Commerce",
    url: "https://mistpen.vercel.app",
    summary:
      "Minimalist Nordic product launch platform combining tactile scroll storytelling, technical spec breakdowns, and seamless cart conversion.",
    architecture:
      "Engineered by Hatake IT using Framer Motion scroll-linked hardware reveals, Next.js image optimization, and Vercel Edge delivery.",
    metrics: "Scroll-Linked Product Storytelling",
    tags: ["Next.js", "Framer Motion", "Vercel", "D2C"],
    featured: false,
    visible: true,
  },
  {
    id: "mtndekor",
    slug: "mtndekor",
    title: "MtnDekor — Scandinavian Architectural Decor Commerce",
    category: "E-Commerce",
    url: "https://mtndekor.vercel.app",
    summary:
      "Curated interior and architectural surface commerce platform with high-resolution room previews and custom dimension quoting.",
    architecture:
      "Built by Hatake IT with Next.js dynamic catalog routes, custom pricing estimators, and responsive visual galleries on Vercel.",
    metrics: "Dynamic Dimension Quote Engine",
    tags: ["Next.js", "Vercel", "E-Commerce", "TypeScript"],
    featured: false,
    visible: true,
  },
  {
    id: "diniedesign",
    slug: "diniedesign",
    title: "Dinie Design — Bespoke Studio & Product Showcase",
    category: "E-Commerce",
    url: "https://diniedesign.vercel.app",
    summary:
      "Editorial product showcase and custom commission portal crafted with serene Nordic spacing and fluid page transitions.",
    architecture:
      "Engineered by Hatake IT with Next.js App Router, Framer Motion shared-element transitions, and responsive art-directed grids.",
    metrics: "Fluid Editorial Page Transitions",
    tags: ["Next.js", "Framer Motion", "Vercel", "Design System"],
    featured: false,
    visible: true,
  },
  {
    id: "hatake-enterprises",
    slug: "hatake-enterprises",
    title: "Hatake Enterprises — Nordic Venture & Holding Portal",
    category: "Hospitality & Brands",
    url: "https://hatake-enterprises.vercel.app",
    summary:
      "Corporate architecture hub presenting multi-vertical Nordic ventures, operational capabilities, and partner channels.",
    architecture:
      "Engineered by The Hatake IT Engineering Team on Next.js, Tailwind CSS, and Vercel global edge infrastructure.",
    metrics: "100/100 Core Web Vitals",
    tags: ["Next.js", "Vercel", "Tailwind CSS", "Brand Architecture"],
    featured: false,
    visible: true,
  },
  {
    id: "hola-trail",
    slug: "hola-trail",
    title: "Hola Trail — Interactive Expedition & Trail Platform",
    category: "Hospitality & Brands",
    url: "https://hola-trail.vercel.app",
    summary:
      "Outdoor adventure and route discovery web app with elevation telemetry, itinerary planning, and mobile offline-friendly UX.",
    architecture:
      "Built by Hatake IT integrating Firebase backend services, interactive route mapping, and mobile-first Next.js views on Vercel.",
    metrics: "Field-Ready Mobile Route UX",
    tags: ["Firebase", "Next.js", "Vercel", "Maps & Geo"],
    featured: false,
    visible: true,
  },
  {
    id: "jwstreetfood",
    slug: "jwstreetfood",
    title: "JW Streetfood — Culinary Brand & Event Ordering Hub",
    category: "Hospitality & Brands",
    url: "https://jwstreetfood2.vercel.app",
    summary:
      "High-energy Nordic streetfood digital flagship featuring live menu showcases, catering booking flows, and mobile location schedules.",
    architecture:
      "Engineered by Hatake IT for instant mobile loading over cellular networks using Next.js static/ISR hybrid routes on Vercel.",
    metrics: "Sub-Second Cellular Load Time",
    tags: ["Next.js", "Vercel", "Hospitality", "Mobile-First"],
    featured: false,
    visible: true,
  },
  {
    id: "urhund",
    slug: "urhund",
    title: "Urhund — Nordic Heritage Brand Experience",
    category: "Hospitality & Brands",
    url: "https://urhund.vercel.app",
    summary:
      "Atmospheric Nordic brand identity platform pairing bold typographic hierarchy with smooth motion choreography.",
    architecture:
      "Built by Hatake IT using Next.js App Router, custom SVG Nordic motifs, and Framer Motion viewport reveals.",
    metrics: "Bespoke Nordic Motion Identity",
    tags: ["Next.js", "Framer Motion", "Vercel", "Brand"],
    featured: false,
    visible: true,
  },
  {
    id: "queamor",
    slug: "queamor",
    title: "QueAmor — Boutique Hospitality & Lifestyle Experience",
    category: "Hospitality & Brands",
    url: "https://queamor.vercel.app",
    summary:
      "Refined hospitality and guest inquiry web platform designed for effortless mobile browsing and reservation conversions.",
    architecture:
      "Engineered by Hatake IT on Next.js and Vercel with optimized visual storytelling and streamlined booking inquiries.",
    metrics: "Mobile-First Guest Conversion",
    tags: ["Next.js", "Vercel", "Hospitality", "UX"],
    featured: false,
    visible: true,
  },
];
