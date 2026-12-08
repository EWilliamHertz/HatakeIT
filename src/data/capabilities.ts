export interface CapabilityItem {
  id: string;
  name: string;
  tagline: string;
  layer: string;
  metric: string;
  description: string;
  deepDive: string;
  protocols: string[];
  accentHex: string;
  orbitPosition: [number, number, number];
}

export const CORE_CAPABILITIES: CapabilityItem[] = [
  {
    id: "3d-animations",
    name: "3D Animations",
    tagline: "60fps WebGL & React Three Fiber",
    layer: "Spatial Experience Layer",
    metric: "60 FPS Mobile WebGL",
    description:
      "Hardware-accelerated Three.js, React Three Fiber, and GLSL shader pipelines tuned for instant mobile touch responsiveness and battery-safe frame pacing.",
    deepDive:
      "Hatake IT authors instanced geometries, procedural Nordic crystal lattices, adaptive DPR scaling, and reduced-motion fallbacks so spatial web interfaces remain silky on 375px mobile viewports and desktop workstations alike.",
    protocols: [
      "Three.js / R3F",
      "@react-three/drei",
      "Adaptive DPR",
      "Framer Motion 3D",
    ],
    accentHex: "#38BDF8",
    orbitPosition: [0, 1.45, 0],
  },
  {
    id: "firebase",
    name: "Firebase",
    tagline: "Zero-Trust Identity & Real-Time Sync",
    layer: "Auth & Realtime State Layer",
    metric: "< 40ms Token Verification",
    description:
      "Enterprise authentication (Email/Password + Google OAuth) paired with hardened Cloud Firestore real-time document listeners and strict RBAC security rules.",
    deepDive:
      "Every protected admin surface and live collaborative state channel leverages modular Firebase v11 tree-shaken bundles, atomic Firestore transactions, and zero-PII-leakage security validators.",
    protocols: [
      "Firebase Auth",
      "Google OAuth 2.0",
      "Cloud Firestore",
      "Hardened Rules v2",
    ],
    accentHex: "#22D3EE",
    orbitPosition: [1.35, 0.72, 0.35],
  },
  {
    id: "vercel",
    name: "Vercel",
    tagline: "Global Edge Network & Instant Rollouts",
    layer: "Edge Compute & CDN Layer",
    metric: "99.99% Global Edge SLA",
    description:
      "Zero-cold-start Edge Functions, ISR caching, preview environments per commit, and sub-50ms TTFB across Nordic, European, and global POPs.",
    deepDive:
      "Our Next.js App Router deployments exploit streaming React Server Components, dynamic bundle splitting, and Edge Middleware to deliver tactile native-app speed across dozens of production domains.",
    protocols: [
      "Vercel Edge Network",
      "Next.js App Router",
      "Streaming SSR",
      "Fluid Compute",
    ],
    accentHex: "#67E8F9",
    orbitPosition: [1.35, -0.72, -0.35],
  },
  {
    id: "neon-db",
    name: "Neon DB",
    tagline: "Serverless Postgres & pgvector",
    layer: "Relational & Vector Data Layer",
    metric: "Instant DB Branching",
    description:
      "Autoscaling serverless PostgreSQL over HTTP/WebSockets with Drizzle ORM type-safety, instant copy-on-write branching, and native pgvector similarity search.",
    deepDive:
      "Neon DB powers Hatake IT's relational transactional workloads and private RAG embedding indexes, scaling down to zero during quiet windows and bursting instantaneously under traffic spikes.",
    protocols: [
      "@neondatabase/serverless",
      "Drizzle ORM",
      "pgvector HNSW",
      "Branch-per-PR",
    ],
    accentHex: "#38BDF8",
    orbitPosition: [0, -1.45, 0.2],
  },
  {
    id: "github",
    name: "GitHub",
    tagline: "Automated CI/CD & Immutable Audits",
    layer: "Source & Governance Layer",
    metric: "100% Verified Builds",
    description:
      "Strict TypeScript verification gates, automated security scanning, ephemeral preview deployments, and reproducible monorepo release pipelines.",
    deepDive:
      "All Hatake IT engineering deliverables pass deterministic build, lint, schema-check, and security-rule validation pipelines prior to atomic production promotion.",
    protocols: [
      "GitHub Actions",
      "Strict Typechecks",
      "Preview Gates",
      "Immutable Releases",
    ],
    accentHex: "#94A3B8",
    orbitPosition: [-1.35, -0.72, 0.35],
  },
  {
    id: "antigravity",
    name: "Antigravity",
    tagline: "Autonomous Multi-Agent Orchestration",
    layer: "Agentic Engineering Layer",
    metric: "10x Engineering Velocity",
    description:
      "Coordinated autonomous engineering workflows, parallel subagent verification, live tool execution, and self-healing architectural pipelines.",
    deepDive:
      "Hatake IT utilizes Antigravity to orchestrate multi-step code synthesis, automated security red-teaming, schema migrations, and parallel end-to-end verification loops.",
    protocols: [
      "Multi-Agent Swarms",
      "Tool-Use Pipelines",
      "MCP Integration",
      "Autonomous QA",
    ],
    accentHex: "#22D3EE",
    orbitPosition: [-1.35, 0.72, -0.35],
  },
  {
    id: "carbon",
    name: "Carbon",
    tagline: "Frontier Reasoning & Multimodal Intelligence",
    layer: "Cognitive Model Core",
    metric: "Deep Reasoning Synthesis",
    description:
      "High-precision frontier reasoning model powering structured synthesis, complex system architecture planning, multimodal perception, and deterministic JSON tool calls.",
    deepDive:
      "Paired with Antigravity orchestration, Carbon acts as the cognitive engine behind Hatake IT's enterprise RAG assistants, autonomous operations agents, and low-latency structured inference APIs.",
    protocols: [
      "Frontier Reasoning",
      "Structured Outputs",
      "Multimodal Context",
      "Streaming Tokens",
    ],
    accentHex: "#7DD3FC",
    orbitPosition: [0, 0, 1.2],
  },
];

export interface ArchitectureFlowNode {
  id: string;
  title: string;
  subtitle: string;
  tech: string;
  tier: "client" | "edge" | "agentic" | "data";
  summary: string;
  latencyBadge: string;
  connections: string[];
}

export const ARCHITECTURE_TOPOLOGY: ArchitectureFlowNode[] = [
  {
    id: "client-mesh",
    title: "Mobile-First Spatial Client",
    subtitle: "Next.js App Router + React Three Fiber",
    tech: "3D Animations • Framer Motion",
    tier: "client",
    summary:
      "Touch-optimized 375px+ responsive UI with 60fps WebGL shaders, optimistic UI transitions, and progressive streaming boundaries.",
    latencyBadge: "16.6ms frame budget",
    connections: ["vercel-edge", "firebase-realtime"],
  },
  {
    id: "vercel-edge",
    title: "Vercel Serverless & Edge Compute",
    subtitle: "Global Routing & Streaming APIs",
    tech: "Vercel • GitHub CI/CD",
    tier: "edge",
    summary:
      "Zero-cold-start Edge route handlers authenticate requests, stream AI tokens via SSE, and enforce rate-limits close to Nordic & global users.",
    latencyBadge: "< 35ms global TTFB",
    connections: ["antigravity-carbon", "neon-postgres"],
  },
  {
    id: "firebase-realtime",
    title: "Firebase Identity & Live Sync",
    subtitle: "OAuth / Email Auth + Cloud Firestore",
    tech: "Firebase Auth • Firestore",
    tier: "edge",
    summary:
      "Cryptographic JWT verification, Google Sign-In & Email/Password access control, and real-time document snapshots protected by strict schema validators.",
    latencyBadge: "Real-time WebSocket push",
    connections: ["antigravity-carbon", "neon-postgres"],
  },
  {
    id: "antigravity-carbon",
    title: "Antigravity + Carbon Cognitive Core",
    subtitle: "Autonomous Multi-Agent Execution",
    tech: "Antigravity • Carbon",
    tier: "agentic",
    summary:
      "Orchestrates specialized agents for RAG retrieval, deterministic tool invocation, multimodal synthesis, and automated business workflows.",
    latencyBadge: "Parallel agent fan-out",
    connections: ["neon-postgres"],
  },
  {
    id: "neon-postgres",
    title: "Neon Serverless Postgres + pgvector",
    subtitle: "Transactional & Vector Persistence",
    tech: "Neon DB • Drizzle ORM",
    tier: "data",
    summary:
      "Type-safe relational storage combined with HNSW vector embeddings for zero-hallucination semantic search and instant database branching.",
    latencyBadge: "Sub-10ms HNSW lookup",
    connections: [],
  },
];
