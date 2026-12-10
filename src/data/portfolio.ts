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

/** Buyer-facing labels for the archive filter rail. */
export const PORTFOLIO_CATEGORY_LABELS: Record<PortfolioCategory, string> = {
  "E-Commerce": "E-Commerce & B2B",
  "Gaming & 3D": "Gaming & Spatial 3D",
  "SaaS & Finance": "SaaS, Finance & AI",
  "Hospitality & Brands": "Hospitality & Brands",
};

export type DeploymentStatus =
  | "Client Production"
  | "Proprietary Venture"
  | "R&D / Prototype";

export const DEPLOYMENT_STATUSES: DeploymentStatus[] = [
  "Client Production",
  "Proprietary Venture",
  "R&D / Prototype",
];

export interface PortfolioGalleryImage {
  src: string;
  caption: string;
}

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
  /**
   * 16:10 cover rendered on the archive card. Generated automatically by
   * `npm run capture:portfolio` into /public/images/portfolio/<slug>/cover.png.
   */
  coverImage?: string;
  /** Click-through gallery shown in the project modal. */
  gallery?: PortfolioGalleryImage[];
  featured: boolean;
  visible: boolean;
  createdAt?: string;
  /** Client Production · Proprietary Venture · R&D / Prototype */
  status?: DeploymentStatus;
  /** Public naming or attribution caveat shown inside the build notes. */
  note?: string;
}

export function getDeploymentStatus(project: PortfolioProject): DeploymentStatus {
  return project.status ?? "Proprietary Venture";
}

export interface FlagshipCaseStudy {
  code: string;
  title: string;
  discipline: string;
  scope: string;
  role: string;
  problem: string;
  decisions: string;
  outcome: string;
  relatedSlugs: string[];
  anchorSlug: string;
  stack: string[];
}

/**
 * Proof strip shown directly under the hero. Every figure here is countable
 * from the archive or the live sites themselves — no estimates.
 */
export const PROOF_STATS: { value: string; label: string; footnote?: string }[] = [
  {
    value: "25",
    label: "Public builds, each linked to the URL it is actually served from",
  },
  {
    value: "7",
    label: "GlimmerFall titles running on their own subdomains",
  },
  {
    value: "6",
    label: "Swedish-language storefronts and brand sites in production",
  },
  {
    value: "EU / GDPR",
    label: "European edge hosting, Swedish data stewardship, verifiable claims only",
  },
];

export interface StackRow {
  layer: string;
  technologies: string[];
  outcome: string;
}

/** Stack framed by the guarantees technical buyers actually evaluate. */
export const ENGINEERING_STACK: StackRow[] = [
  {
    layer: "Edge Runtime & Delivery",
    technologies: ["Vercel", "Next.js", "GitHub CI/CD"],
    outcome:
      "Fast global edge caching, isolated preview environments per pull request, and zero-downtime production deployments.",
  },
  {
    layer: "Serverless Data & Real-Time State",
    technologies: ["Neon Serverless Postgres", "Firebase", "Cloud Firestore"],
    outcome:
      "Branch-per-PR PostgreSQL workflows paired with real-time client synchronization and role-scoped authentication.",
  },
  {
    layer: "Spatial UI & Interactive WebGL",
    technologies: ["WebGL", "GLSL Shaders", "React Three Fiber"],
    outcome:
      "Hardware-accelerated interactive graphics and tactile scroll choreography tested against real mobile frame budgets.",
  },
  {
    layer: "Agentic Delivery & EU AI Governance",
    technologies: [
      "Evidence-Grounded Retrieval",
      "Source Traceability",
      "EU AI Act Art. 50 Alignment",
    ],
    outcome:
      "Agentic workflows engineered for source attribution, explicit AI-interaction disclosure, EU data residency, and GDPR accountability.",
  },
];

/**
 * Public flagship case studies. These are the only projects surfaced in the
 * homepage spotlight; everything else lives in the filterable archive.
 */
export const FLAGSHIP_CASE_STUDIES: FlagshipCaseStudy[] = [
  {
    code: "Flagship 01",
    title: "Hatake Collectibles Commerce & Community",
    discipline: "E-Commerce & B2B",
    scope:
      "Hatake.eu portal and catalog API, Hatake.Shop Swedish TCG retail, HatakeDex card index and Hatake.Social collector network.",
    role: "Proprietary venture — architecture, catalogue plumbing & operations",
    problem:
      "Trading-card and collectibles retail fragments stock across sealed product, graded singles and accessories, while pricing moves daily and buyers arrive from four different entry points: the portal, the shop, the card index and the social feed.",
    decisions:
      "One catalogue model feeds all four surfaces, so the Swedish shop, the index and the social layer cannot disagree about what exists or what it costs. The shop deliberately boots as a client-rendered shell that loads live stock after hydration, keeping the shell cacheable at the edge while prices stay current. Anything not verifiable from stored records — stock counts, allocation status — is rendered as a state, never as narrative copy.",
    outcome:
      "A Swedish-language retail storefront with 1–3 day domestic dispatch, an indexable card database, and an authenticated collector network sharing a single catalogue.",
    relatedSlugs: ["hatake-eu", "hatake-b2b-shop", "hatakedex", "hatake-social"],
    anchorSlug: "hatake-eu",
    stack: ["Next.js", "Vercel Edge", "Neon Postgres", "Firebase", "Catalog API"],
  },
  {
    code: "Flagship 02",
    title: "The GlimmerFall Browser-Native Multiverse",
    discipline: "Gaming & Spatial 3D",
    scope:
      "GlimmerFall Online, GlimmerFall TCG, Crypts, Chronicles (JRPG), Idle, the manga and OST hub, and a separate codex wiki.",
    role: "Proprietary R&D & interactive IP — game architecture & shared universe data",
    problem:
      "Cross-genre browser games usually suffer from heavy asset bundles, erratic mobile frame rates, and isolated player accounts that fracture retention across releases.",
    decisions:
      "Identity, lore and progression live in one shared layer that every title reads from, so a player moves between a card game, a roguelike and an idle RPG without a launcher. Each title solves its own rendering constraint instead of sharing a heavyweight engine: the TCG is a client-rendered canvas app, Crypts is a twin-stick roguelike with procedural chambers, Chronicles is a turn-based engine across ten chapters, and Idle leans on deterministic offline progression with four faction squads.",
    outcome:
      "Seven live properties on separate subdomains, each playable in the browser with no install and no app-store review, all reading the same universe data.",
    relatedSlugs: [
      "glimmerfall-online",
      "glimmerfall-tcg",
      "crypts-glimmerfall",
      "jrpg-glimmerfall",
      "idle-glimmerfall",
      "manga-glimmerfall",
    ],
    anchorSlug: "glimmerfall-tcg",
    stack: ["WebGL Canvas", "Next.js", "Firebase", "Vercel Edge"],
  },
  {
    code: "Flagship 03",
    title: "Financial Tools & Community Products",
    discipline: "SaaS, Finance & AI",
    scope:
      "FinHud, KronaFlow, SamStyre, XeoTrack, Hatake Enterprises and the Ouryie reading community.",
    role: "Product engineering, data modelling & interface systems",
    problem:
      "Finance and community products both live or die on whether the interface tells the truth quickly: a ledger that hides its own arithmetic is worse than no ledger, and a reading tracker that loses progress loses the reader.",
    decisions:
      "Dense financial screens are built around explicit, recomputable figures — assets, debts, ledger entries and vault balances are shown as separate quantities rather than a single opaque total, and anything that requires access sits behind an explicit authentication gate instead of a public mock. Reading and community products keep state per account so progress and history survive a device change.",
    outcome:
      "A set of working financial and community interfaces — authenticated, figure-first, and deliberately narrow in scope rather than pretending to be complete ERP suites.",
    relatedSlugs: ["finhud", "krona-flow", "samstyre", "xeotrack", "hatake-enterprises", "ouryie-ai"],
    anchorSlug: "finhud",
    stack: ["Next.js", "Neon Postgres", "Firebase Auth", "TypeScript"],
  },
  {
    code: "Flagship 04",
    title: "Swedish Brand, Retail & Hospitality Builds",
    discipline: "Hospitality & Brands",
    scope:
      "Dinie Design, MTN DEKOR, MistPen, PremiumLeaf, Kämpabo, Urhund, Hola Trail and QueAmor.",
    role: "Design engineering, Swedish-language content structure & mobile-first storefronts",
    problem:
      "Independent Swedish operators — an artist in Höga Kusten, a vehicle-wrapping shop in Olofström, a farm stay in Småland — compete with marketplaces that outspend them, and most template sites bury the one thing that actually converts: a clear offer in the visitor's own language.",
    decisions:
      "No house style is applied. Each build is organised around the transaction that pays for it: a priced artwork catalogue for Dinie Design, service-and-project pages with a quote path for MTN DEKOR, a colour-coded set builder at 45 kr per pen for MistPen, multi-currency pricing for PremiumLeaf's EU and US shipping, and a trilingual booking flow (SV/EN/DE) for Kämpabo. Swedish copy leads on every site where the buyer is local; motion stays on transform and opacity so the identity never costs a frame.",
    outcome:
      "Fast, locally legible sites where the price, the delivery expectation and the next action are visible on the first screen.",
    relatedSlugs: [
      "diniedesign",
      "mtndekor",
      "mistpen",
      "premiumleaf",
      "kampabo-se",
      "urhund",
    ],
    anchorSlug: "diniedesign",
    stack: ["Next.js", "Vercel Edge", "Swedish Copy Systems", "Art Direction"],
  },
];

/**
 * Public deployment archive. Every entry was checked against its own live URL
 * on 2026-12-08 and is described only from what that URL actually serves.
 * Status tags: Client Production · Proprietary Venture · R&D / Prototype.
 */
export const INITIAL_PORTFOLIO_PROJECTS: PortfolioProject[] = [
  // Category A — E-Commerce & B2B
  {
    id: "hatake-eu",
    slug: "hatake-eu",
    title: "Hatake.eu — Multiverse Portal & Catalog API",
    category: "E-Commerce",
    url: "https://www.hatake.eu",
    summary:
      "Front door to the Hatake and GlimmerFall universes, pairing a collectibles catalogue with an automated market-pricing API and a landed-cost tool for B2B buyers.",
    architecture:
      "The portal separates three jobs that usually get tangled: universe navigation, catalogue and pricing data, and margin mathematics. Marketing surfaces stay static and cheap, while pricing endpoints serve computed values so a displayed margin cannot drift from the underlying calculation.",
    metrics: "Portal · Catalog API · Landed-Cost Tool",
    tags: ["Next.js", "Vercel Edge", "Catalog API", "B2B"],
    status: "Proprietary Venture",
    featured: true,
    visible: true,
  },
  {
    id: "hatake-b2b-shop",
    slug: "hatake-b2b-shop",
    title: "Hatake.Shop — Svensk TCG- & Hobbybutik",
    category: "E-Commerce",
    // The Swedish retail store. b2b.hatake.shop is the separate international
    // business platform, so it must not be used as this build's address.
    url: "https://hatake.shop",
    summary:
      "Swedish trading-card and hobby store: sealed TCG product, booster boxes, graded cards, binders, sleeves and collector merchandise, dispatched from Swedish stock in 1–3 days.",
    architecture:
      "The shop boots as a client-rendered shell and pulls live catalogue and stock after hydration. That keeps the shell cacheable at the edge — the part that must never be stale is the price and availability, and those are never baked into static HTML.",
    metrics: "Swedish stock · 1–3 dagars leverans",
    tags: ["Next.js", "Vercel", "TCG Retail", "Svenska"],
    status: "Proprietary Venture",
    featured: true,
    visible: true,
  },
  {
    id: "hatake-b2b-portal",
    slug: "hatake-b2b-portal",
    title: "B2B.Hatake.Shop — Wholesale Portal for TCG Retailers",
    category: "E-Commerce",
    url: "https://b2b.hatake.shop",
    summary:
      "An international business-to-business portal in the making, for trading-card-game shops and entrepreneurs: wholesale ordering, case pricing and account-based purchasing on top of the catalogue the retail store already runs.",
    architecture:
      "Wholesale is a pricing-and-permissions problem before it is a storefront. Prices belong to an account tier rather than to a product, so the catalogue cannot be cached as public HTML the way the retail store is: stock and case availability are read at request time, and access is gated per buyer rather than per route.",
    metrics: "B2B wholesale · in development",
    tags: ["Next.js", "Vercel", "Wholesale", "B2B"],
    status: "R&D / Prototype",
    featured: false,
    visible: true,
  },
  {
    id: "diniedesign",
    slug: "diniedesign",
    title: "Dinie Design — Konst & Design i Höga Kusten",
    category: "E-Commerce",
    url: "https://diniedesign.vercel.app",
    summary:
      "Artist portfolio and shop for Emelie Sirkka Lundmark: paintings, sculptures and illustrations made in Höga Kusten, priced and sold directly from the site.",
    architecture:
      "Artwork has to be judged before it is bought, so images carry the page and the shop grid reuses the same crops as the portfolio. Prices sit on the artwork itself rather than behind a checkout step, which removes the usual 'contact us for price' dead end.",
    metrics: "Konstbutik · prissatta originalverk",
    tags: ["Next.js", "Vercel", "Artist Storefront", "Svenska"],
    status: "Client Production",
    featured: true,
    visible: true,
  },
  {
    id: "mtndekor",
    slug: "mtndekor",
    title: "MTN DEKOR — Fordonsdesign & Optimering",
    category: "E-Commerce",
    url: "https://mtndekor.vercel.app",
    summary:
      "Vehicle design and tuning shop in Olofström, Blekinge: wrapping and vinyl, stone-chip film, window tint and engine optimisation, with services, project gallery, shop and quote contact in one place.",
    architecture:
      "A local service business is bought on evidence, so the project gallery does the selling and each service page ends at the same quote action instead of a generic contact form. The shop sits alongside the services rather than replacing them.",
    metrics: "Foliering · stenskottsfilm · optimering",
    tags: ["Next.js", "Vercel", "Service + Shop", "Svenska"],
    status: "Client Production",
    featured: false,
    visible: true,
  },
  {
    id: "premiumleaf",
    slug: "premiumleaf",
    title: "PremiumLeaf — Cigar Humidors & Lounge Accessories",
    category: "E-Commerce",
    url: "https://premiumleaf.vercel.app",
    summary:
      "Curated cigar retail: Spanish cedar humidors, precision cutters, leather travel cases, lounge accessories and climate cabinets, shipped to Sweden, the EU and the United States.",
    architecture:
      "One catalogue serves three markets, so currency and shipping destination are chosen at the top of the page rather than at checkout, where the surprise usually kills the order. Collections are grouped by how a buyer actually shops — humidors, cases, cutters, cabinets — not by internal category tree.",
    metrics: "Multi-currency · SE / EU / US shipping",
    tags: ["Next.js", "Vercel", "Multi-Currency", "Retail"],
    status: "Client Production",
    featured: true,
    visible: true,
  },
  {
    id: "mistpen",
    slug: "mistpen",
    title: "MistPen — Refillable 3 ml Spray Pens",
    category: "E-Commerce",
    url: "https://mistpen.vercel.app",
    summary:
      "Colour-coded, refillable 3 ml spray pens for perfume, hand sanitiser and mouth spray — one colour per purpose, 45 kr each or three for 100 kr, built into a set on the page.",
    architecture:
      "The product is a colour decision, so the colour code carries the identity and the set builder is the primary interface: pick three, see the bundle price, done. Bundle pricing is shown next to single-unit pricing so the saving is visible without a discount-code ritual.",
    metrics: "45 kr styck · 3 för 100 kr",
    tags: ["Next.js", "Vercel", "Set Builder", "Svenska"],
    status: "Proprietary Venture",
    featured: false,
    visible: true,
  },

  // Category B — Gaming & Spatial 3D
  {
    id: "glimmerfall-tcg",
    slug: "glimmerfall-tcg",
    title: "GlimmerFall TCG — Digital Card Game of Light & Void",
    category: "Gaming & 3D",
    url: "https://www.glimmerfalltcg.com",
    summary:
      "Browser-based digital trading card game built around the Light and Void conflict of the GlimmerFall universe, played in-browser with no install.",
    architecture:
      "Cards are a rendering problem as much as a rules problem, so the client owns the board while match data stays server-authoritative. The app is a client-rendered shell, which keeps the first paint small and lets the card payload stream in behind it.",
    metrics: "Digital TCG · no install",
    tags: ["Browser Game", "Card Game", "Vercel", "GlimmerFall"],
    gallery: [
      {
        src: "/images/glimmerfall/hyper/AWK_H01_hyper_v3.webp",
        caption: "GlimmerFall AWK-H 1st Edition — hyper rare card art",
      },
      {
        src: "/images/glimmerfall/hyper/AWK_H04_hyper_v3.webp",
        caption: "GlimmerFall AWK-H 1st Edition — hyper rare card art",
      },
      {
        src: "/images/glimmerfall/hyper/AWK_H07_hyper_v3.webp",
        caption: "GlimmerFall AWK-H 1st Edition — hyper rare card art",
      },
    ],
    status: "Proprietary Venture",
    featured: true,
    visible: true,
  },
  {
    id: "glimmerfall-online",
    slug: "glimmerfall-online",
    title: "GlimmerFall Online — 2D Pixel MMORPG & Universe Hub",
    category: "Gaming & 3D",
    url: "https://www.glimmerfall.online",
    summary:
      "Entry point to the GlimmerFall universe: a 2D pixel MMORPG world alongside the network of titles — TCG and store, manga, codex wiki, idle RPG, roguelike and the JRPG.",
    architecture:
      "One hub routes players into six separate builds without pretending they are one application. Each title keeps its own deployment and release cadence, so a broken build in the roguelike cannot take the card game offline.",
    metrics: "2D pixel MMORPG · universe hub",
    tags: ["Next.js", "Vercel", "MMORPG", "GlimmerFall"],
    gallery: [
      {
        src: "/images/glimmerfall/hyper/AWK_H02_hyper_v3.webp",
        caption: "GlimmerFall universe — AWK-H 1st Edition card art",
      },
      {
        src: "/images/glimmerfall/hyper/AWK_H05_hyper_v3.webp",
        caption: "GlimmerFall universe — AWK-H 1st Edition card art",
      },
      {
        src: "/images/glimmerfall/hyper/AWK_H08_hyper_v3.webp",
        caption: "GlimmerFall universe — AWK-H 1st Edition card art",
      },
    ],
    status: "Proprietary Venture",
    featured: true,
    visible: true,
  },
  {
    id: "crypts-glimmerfall",
    slug: "crypts-glimmerfall",
    title: "GlimmerFall: Crypts — Twin-Stick Roguelike",
    category: "Gaming & 3D",
    url: "https://www.crypts.glimmerfall.online",
    summary:
      "Twin-stick roguelike dungeon crawler with procedurally generated chambers, a roster of champions and fast, browser-native combat.",
    architecture:
      "Procedural generation runs on deterministic seeds so a run can be reproduced and debugged instead of argued about. Combat is twin-stick — pointer or touch — which means the input layer, not the renderer, sets the difficulty curve on phones.",
    metrics: "Twin-stick roguelike · procedural",
    tags: ["Browser Game", "Roguelike", "Procedural", "GlimmerFall"],
    gallery: [
      {
        src: "/images/glimmerfall/hyper/AWK_H03_hyper_v3.webp",
        caption: "Crypts — champion roster art from the GlimmerFall set",
      },
      {
        src: "/images/glimmerfall/hyper/AWK_H06_hyper_v3.webp",
        caption: "Crypts — champion roster art from the GlimmerFall set",
      },
    ],
    status: "Proprietary Venture",
    featured: false,
    visible: true,
  },
  {
    id: "jrpg-glimmerfall",
    slug: "jrpg-glimmerfall",
    title: "GlimmerFall: Chronicles of the Fractured Nexus",
    category: "Gaming & 3D",
    url: "https://www.jrpg.glimmerfall.online",
    summary:
      "Turn-based JRPG set in the canonical GlimmerFall universe across ten story chapters, with Sanctuary Haven as the home base and four Mythic Keystone Crypts.",
    architecture:
      "Turn order is explicit state, so combat resolves from a queue rather than animation callbacks — a design choice that keeps save files valid across balance patches. Chapters are data, not code, which lets story content grow without redeploying the engine.",
    metrics: "10 chapters · turn-based",
    tags: ["Browser Game", "JRPG", "Turn-Based", "GlimmerFall"],
    gallery: [
      {
        src: "/images/glimmerfall/hyper/AWK_H02_hyper_v3.webp",
        caption: "Chronicles of the Fractured Nexus — set artwork",
      },
      {
        src: "/images/glimmerfall/hyper/AWK_H07_hyper_v3.webp",
        caption: "Chronicles of the Fractured Nexus — set artwork",
      },
    ],
    status: "Proprietary Venture",
    featured: false,
    visible: true,
  },
  {
    id: "idle-glimmerfall",
    slug: "idle-glimmerfall",
    title: "GlimmerFall Idle — Faction Incremental RPG",
    category: "Gaming & 3D",
    url: "https://www.idle.glimmerfall.online",
    summary:
      "Incremental RPG commanding the Solari, Umbri, Terra and Aether squads across the Fractured Nexus, with seven skills levelled 1–99, 322 Awakening cards and the Astral Convergence endgame.",
    architecture:
      "Idle games earn offline, so progression is computed from elapsed time on return rather than ticked continuously in a background tab. That keeps the client light and makes the numbers identical whether the player was away for ten minutes or ten days.",
    metrics: "322 Awakening cards · 7 skills",
    tags: ["Browser Game", "Idle RPG", "Progression", "GlimmerFall"],
    gallery: [
      {
        src: "/images/glimmerfall/hyper/AWK_H05_hyper_v3.webp",
        caption: "Idle — faction awakening card art",
      },
      {
        src: "/images/glimmerfall/hyper/AWK_H08_hyper_v3.webp",
        caption: "Idle — faction awakening card art",
      },
    ],
    status: "Proprietary Venture",
    featured: false,
    visible: true,
  },
  {
    id: "manga-glimmerfall",
    slug: "manga-glimmerfall",
    title: "GlimmerFall — The Fractured Nexus: Manga & OST",
    category: "Gaming & 3D",
    url: "https://www.manga.glimmerfall.online",
    summary:
      "Universe hub for the GlimmerFall story: the Fractured Nexus manga, the built-in soundtrack, the trailer and the four factions that the games draw from.",
    architecture:
      "Music and long-form reading share one page, so audio never blocks the reader: the OST loads on intent, and chapter pages are served as image sequences rather than a single heavy document. Faction lore links directly to the games that use it.",
    metrics: "Manga · OST · four factions",
    tags: ["Next.js", "Vercel", "Manga Reader", "GlimmerFall"],
    gallery: [
      {
        src: "/images/glimmerfall/hyper/AWK_H01_hyper_v3.webp",
        caption: "The Fractured Nexus — manga key art from the set",
      },
      {
        src: "/images/glimmerfall/hyper/AWK_H06_hyper_v3.webp",
        caption: "The Fractured Nexus — manga key art from the set",
      },
    ],
    status: "Proprietary Venture",
    featured: false,
    visible: true,
  },
  {
    id: "hatakedex",
    slug: "hatakedex",
    title: "HatakeDex — Pokémon TCG Collection Hub",
    category: "Gaming & 3D",
    url: "https://hatakedex.vercel.app",
    summary:
      "Pokémon trading-card collection hub connected to Hatake.Social, for tracking what you own and what you are still chasing across sets.",
    architecture:
      "The index is a client app that reads from the shared Hatake social identity, so a collection belongs to an account rather than a browser. Sets and cards are stored as references, which keeps the payload small as the card database grows.",
    metrics: "Pokémon TCG collection tracking",
    tags: ["Next.js", "Vercel", "Pokémon TCG", "Hatake Social"],
    status: "Proprietary Venture",
    featured: false,
    visible: true,
  },
  {
    id: "seedslingers",
    slug: "seedslingers",
    title: "SeedSingers — Solarpunk Turn-Based MMORPG",
    category: "Gaming & 3D",
    url: "https://aethelgard-eight.vercel.app",
    summary:
      "Alpha build of a turn-based pixel-art Solarpunk MMORPG: the Great Bloom has swallowed the old world, and Seed-Singers pacify ancient AI Guardians to rebuild society.",
    architecture:
      "Turn-based combat on a pixel grid keeps the render cost flat on low-end phones, which matters for a game that expects long sessions. Story arrives as collected data-logs, so lore can be added without touching the combat engine.",
    metrics: "Alpha v0.0.1 · turn-based",
    tags: ["Browser Game", "MMORPG", "Pixel Art", "Alpha"],
    status: "R&D / Prototype",
    featured: false,
    visible: true,
    note:
      "Deployed from the project's current Vercel URL (aethelgard-eight.vercel.app); the seedslingers.vercel.app alias currently serves an empty shell.",
  },

  // Category C — SaaS, Finance & AI
  {
    id: "ouryie-ai",
    slug: "ouryie-ai",
    title: "Ouryie — Manga & Visual Novel Community",
    category: "SaaS & Finance",
    url: "https://ouryie.vercel.app",
    summary:
      "Community platform for manga and visual-novel readers: read in the browser, track chapter progress, join communities and discover new series.",
    architecture:
      "Progress tracking is the retention mechanic, so reading position is written per account per chapter rather than per session. Discovery is driven by what a reader finishes, not what they click, which keeps recommendations honest.",
    metrics: "Chapter tracking · reader communities",
    tags: ["Next.js", "Vercel", "Community", "Reading Tracker"],
    status: "Proprietary Venture",
    featured: false,
    visible: true,
    note:
      "Earlier copy on this site described an AI knowledge workspace; the live product is a manga and visual-novel community.",
  },
  {
    id: "krona-flow",
    slug: "krona-flow",
    title: "KronaFlow — Multi-Currency Financial Tool",
    category: "SaaS & Finance",
    url: "https://krona-flow-emergent.vercel.app",
    summary:
      "Browser-based financial tool for working with Nordic multi-currency figures, shipped as a hosted app with its workspace behind the landing shell.",
    architecture:
      "The public page is a client-rendered shell that mounts the workspace app; currency handling lives in the client layer so switching base currency recalculates locally instead of waiting on a round trip.",
    metrics: "Multi-currency workspace",
    tags: ["Next.js", "Vercel", "Finance", "Multi-Currency"],
    status: "R&D / Prototype",
    featured: false,
    visible: true,
    note:
      "Public page is a minimal shell; feature detail is not published externally, so this entry describes only the shared surface.",
  },
  {
    id: "finhud",
    slug: "finhud",
    title: "FinHud — Financial Command Center",
    category: "SaaS & Finance",
    url: "https://finhud.vercel.app",
    summary:
      "Terminal-styled financial monitoring system with separate ledger, assets, debts and vault views, entered through an explicit authorisation gate.",
    architecture:
      "Dense financial screens fail when they collapse every number into one total, so each quantity keeps its own panel and its own arithmetic. The access gate is a real screen, not a visual flourish: the workspace does not render before authentication.",
    metrics: "Ledger · assets · debts · vault",
    tags: ["Next.js", "Vercel", "Finance", "Auth"],
    status: "R&D / Prototype",
    featured: true,
    visible: true,
  },
  {
    id: "samstyre",
    slug: "samstyre",
    title: "SamStyre — Nordic Governance Workspace",
    category: "SaaS & Finance",
    url: "https://samstyre.vercel.app",
    summary:
      "Nordic governance and board-workflow workspace, currently surfacing a minimal public landing shell ahead of its application layer.",
    architecture:
      "Governance software is judged on record integrity, so the plan is append-only decisions rather than editable minutes. The deployed surface today is the shell only, which is why it is labelled as a prototype rather than production.",
    metrics: "Prototype shell",
    tags: ["Next.js", "Vercel", "Governance", "Prototype"],
    status: "R&D / Prototype",
    featured: false,
    visible: true,
    note:
      "Only a landing shell is deployed; no application features are publicly reachable at this URL.",
  },
  {
    id: "xeotrack",
    slug: "xeotrack",
    title: "XeoTrack — Personal Finance Tracker",
    category: "SaaS & Finance",
    url: "https://xeotrack.vercel.app",
    summary:
      "Personal finance command centre: sign in, track income and spending, and review balances in one authenticated workspace with a demo account for evaluation.",
    architecture:
      "Personal finance tools are only trusted if the numbers survive scrutiny, so every figure traces back to a recorded entry rather than a blended estimate. A demo login lowers the cost of trying it before committing real data.",
    metrics: "Personal finance · demo login",
    tags: ["Next.js", "Vercel", "Personal Finance", "Auth"],
    status: "R&D / Prototype",
    featured: false,
    visible: true,
  },
  {
    id: "hatake-enterprises",
    slug: "hatake-enterprises",
    title: "Hatake Enterprises — Argon Financial Command Center",
    category: "SaaS & Finance",
    url: "https://hatake-enterprises.vercel.app",
    summary:
      "Consolidated financial management and debt-liquidation workspace built on the Argon design system, backed by Neon Serverless PostgreSQL.",
    architecture:
      "Debt liquidation is a scheduling problem before it is a visual one: payments are ordered by cost of carry, and the workspace recomputes the payoff path whenever a balance changes. PostgreSQL holds the ledger so the schedule survives a cleared browser.",
    metrics: "Debt liquidation · Neon Postgres",
    tags: ["Next.js", "Neon Postgres", "Finance", "Vercel"],
    status: "Proprietary Venture",
    featured: false,
    visible: true,
  },
  {
    id: "hatake-social",
    slug: "hatake-social",
    title: "Hatake.Social — TCG Social Platform & Marketplace",
    category: "SaaS & Finance",
    url: "https://www.hatake.social",
    summary:
      "Collector network and marketplace for trading-card players, with authentication as the entry point and the community graph behind it.",
    architecture:
      "Marketplace and social share one identity: a trade only makes sense between accounts that already have reputation. That is why the site opens at authentication instead of a browsable feed — the graph is the product.",
    metrics: "Collector graph · marketplace",
    tags: ["Next.js", "Vercel", "Firebase Auth", "Marketplace"],
    status: "Proprietary Venture",
    featured: false,
    visible: true,
  },

  // Category D — Hospitality & Brands
  {
    id: "kampabo-se",
    slug: "kampabo-se",
    title: "Kämpabo — Familjegård & Semesterboende i Småland",
    category: "Hospitality & Brands",
    url: "https://www.kampabo.se",
    summary:
      "Trilingual booking site for a family farm and holiday stay outside Anderstorp in Småland, near Gnosjö, Hestra and Isaberg — cottages, lake fishing and rowing boat included.",
    architecture:
      "Guests arrive on a phone, often from a booking aggregator, so the property, the surroundings and the booking action are ordered for that entry — and the whole site is available in Swedish, English and German, because the guests are not all local.",
    metrics: "SV / EN / DE · direktbokning",
    tags: ["Next.js", "Vercel", "Hospitality", "Trilingual"],
    status: "Client Production",
    featured: false,
    visible: true,
  },
  {
    id: "hola-trail",
    slug: "hola-trail",
    title: "Hola Trail — Beginner Spanish Learning",
    category: "Hospitality & Brands",
    url: "https://hola-trail.vercel.app",
    summary:
      "Beginner Spanish course in the browser: short lessons, reading, writing and listening practice with smart review and progress saved to the learner's account.",
    architecture:
      "Language apps lose learners at the review step, so review is spaced from what was actually missed rather than what the syllabus says comes next. Progress is stored per account, which is what makes returning to the trail feel continuous.",
    metrics: "Beginner course · saved progress",
    tags: ["Next.js", "Vercel", "Education", "Progress Tracking"],
    status: "Proprietary Venture",
    featured: false,
    visible: true,
  },
  {
    id: "urhund",
    slug: "urhund",
    title: "Urhund.se — Asiatiska & Primitiva Hundraser",
    category: "Hospitality & Brands",
    url: "https://urhund.vercel.app",
    summary:
      "Swedish hub for Asian and primitive dog breeds: a breed guide, health requirements, verified kennels, and a social layer for owners, breeders and sitters.",
    architecture:
      "The site opens by asking who you are — owner, breeder or sitter — and then routes to a different set of tools, because a breed guide and a dog-sitting marketplace share an audience but not a task. Dog profiles and playdate listings hang off that role choice.",
    metrics: "Rasguide · kennlar · socialt lager",
    tags: ["Next.js", "Vercel", "Community", "Svenska"],
    status: "Client Production",
    featured: false,
    visible: true,
  },
  {
    id: "queamor",
    slug: "queamor",
    title: "QueAmor — International Dating",
    category: "Hospitality & Brands",
    url: "https://queamor.vercel.app",
    summary:
      "International dating site for finding matches across borders, with a distance radius or country search and timezone support so conversations happen at a sane hour.",
    architecture:
      "Cross-border dating fails on two mechanics: search that ignores geography and timing that ignores timezones. Both are handled at the discovery layer — radius or country first, then local time on every profile — rather than buried in settings.",
    metrics: "Radius & country search · timezones",
    tags: ["Next.js", "Vercel", "Dating", "Search"],
    status: "Proprietary Venture",
    featured: false,
    visible: true,
  },
];
