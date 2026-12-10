export interface AcademyPlaybookStep {
  stepNumber: number;
  title: string;
  tools: string[];
  detail: string;
  commandOrPackage?: string;
}

export interface AcademyPricingTier {
  tier: string;
  timeline: string;
  effortHours: string;
  suggestedInvestment: string;
  deliverables: string;
}

export interface AISolutionModule {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  tagline: string;
  summary: string;
  stackBadges: string[];
  latencyMetric: string;
  roiMetric: string;
  // For /ai-solutions expandable architecture card
  architectureStages: {
    stage: string;
    component: string;
    detail: string;
  }[];
  deliverablesList: string[];
  idealUseCases: string[];
  // For /admin Tab 1: AI Methods Academy
  academy: {
    plainEnglishConcept: string;
    underTheHoodFlow: string[];
    playbook: AcademyPlaybookStep[];
    starterCodeFilename: string;
    starterCode: string;
    systemPromptTitle: string;
    systemPrompt: string;
    scopingQuestions: string[];
    pricingCheatSheet: AcademyPricingTier[];
    masteryChecklist: {
      id: string;
      label: string;
    }[];
  };
}

export const AI_SOLUTIONS_DATA: AISolutionModule[] = [
  {
    id: "autonomous-agentic-workflows",
    number: "01",
    title: "Autonomous Agentic Workflows",
    shortTitle: "Agentic Workflows",
    tagline: "Multi-agent operational pipelines powered by Antigravity & Gemini",
    summary:
      "Multi-agent pipelines that automate operations, code generation, QA verification, and multi-step business tasks using Antigravity orchestration & Gemini frontier reasoning.",
    stackBadges: ["Antigravity", "Gemini", "Next.js", "Firebase", "Neon DB"],
    latencyMetric: "Parallel Subagent Fan-Out",
    roiMetric: "Ops time saved — measured per workflow",
    architectureStages: [
      {
        stage: "01. Trigger & Guardrail Gate",
        component: "Next.js Route Handler + Firebase Auth",
        detail:
          "Authenticated webhook or operator request enters a typed validation boundary with role permissions and budget caps.",
      },
      {
        stage: "02. Planner & Task Decomposition",
        component: "Gemini Reasoning Core",
        detail:
          "Decomposes ambiguous business objectives into deterministic DAG sub-tasks with strict JSON tool contracts.",
      },
      {
        stage: "03. Parallel Worker Execution",
        component: "Antigravity Orchestration Engine",
        detail:
          "Spawns isolated specialist agents (research, SQL synthesis, API integration, verification) executing in parallel.",
      },
      {
        stage: "04. Audit & Human-in-the-Loop Sync",
        component: "Cloud Firestore + Neon DB",
        detail:
          "Streams live step telemetry to Firestore UI snapshots while committing immutable audit logs to Neon PostgreSQL.",
      },
    ],
    deliverablesList: [
      "Custom multi-agent supervisor & specialist topology",
      "Deterministic JSON tool-calling schemas & retry circuit breakers",
      "Real-time Firestore operator approval cockpit",
      "Immutable execution & token-cost audit ledger in Neon DB",
    ],
    idealUseCases: [
      "Automated B2B RFP analysis & technical proposal generation",
      "Autonomous repository QA, PR review & regression triage",
      "Back-office invoice reconciliation & ERP workflow execution",
    ],
    academy: {
      plainEnglishConcept:
        "Instead of asking a single LLM prompt to do ten fragile things at once, an Agentic Workflow splits work the way an engineering studio does: a Coordinator (Gemini) breaks the goal into steps, Antigravity dispatches specialized worker agents with strict tools (database lookup, email draft, code runner), and a Reviewer agent verifies the output against rules before saving results to Firestore and Neon DB.",
      underTheHoodFlow: [
        "Client triggers `/api/agents/run` -> creates a `runs/{runId}` doc in Firestore with `status: 'queued'`.",
        "Coordinator calls Gemini with structured JSON schema output to emit an ordered task graph.",
        "Antigravity fan-out executes independent tool calls concurrently via `Promise.all` with per-step timeouts.",
        "Verifier pass checks schema compliance & safety constraints; writes live progress back to Firestore so the UI updates instantly.",
      ],
      playbook: [
        {
          stepNumber: 1,
          title: "Scaffold Next.js Agent Route & State Schema",
          tools: ["Next.js", "Firebase", "Neon DB"],
          detail:
            "Create a Firestore `agent_runs` collection for live UI streaming and a Neon DB `agent_audit_logs` table via Drizzle ORM for permanent compliance logs.",
          commandOrPackage: "npm install firebase @neondatabase/serverless drizzle-orm zod",
        },
        {
          stepNumber: 2,
          title: "Define Deterministic Tool Contracts with Zod",
          tools: ["Gemini", "TypeScript"],
          detail:
            "Never let an agent execute arbitrary strings. Wrap every external action (CRM lookup, SQL query, Slack/email draft) in a strict Zod schema validated before execution.",
          commandOrPackage: "src/lib/agents/tools.ts",
        },
        {
          stepNumber: 3,
          title: "Wire Antigravity Parallel Orchestration Loop",
          tools: ["Antigravity", "Gemini"],
          detail:
            "Implement the Planner -> Parallel Workers -> Critic loop. Cap max iterations (e.g., `MAX_STEPS = 6`) so runaway loops can never spike API costs.",
          commandOrPackage: "src/app/api/agents/orchestrate/route.ts",
        },
        {
          stepNumber: 4,
          title: "Deploy to Vercel with Fluid Compute & Streaming Telemetry",
          tools: ["Vercel", "GitHub"],
          detail:
            "Configure `maxDuration = 60` on the Next.js route handler, store API secrets in Vercel Environment Variables, and stream live step badges to the client via Firestore `onSnapshot`.",
          commandOrPackage: "vercel deploy --prod",
        },
      ],
      starterCodeFilename: "src/app/api/agents/orchestrate/route.ts",
      starterCode: `import { NextResponse } from "next/server";

export const maxDuration = 60;

interface AgentTask {
  id: string;
  role: "researcher" | "executor" | "verifier";
  instruction: string;
}

export async function POST(req: Request) {
  const { objective, runId } = await req.json();

  // 1. Gemini Planner Step — decompose into bounded parallel tasks
  const plannedTasks: AgentTask[] = [
    { id: "t1", role: "researcher", instruction: \`Gather domain context for: \${objective}\` },
    { id: "t2", role: "executor", instruction: \`Synthesize structured deliverable for: \${objective}\` },
  ];

  // 2. Antigravity Fan-Out Pattern — run independent workers in parallel
  const workerOutputs = await Promise.all(
    plannedTasks.map(async (task) => {
      // Replace with your Gemini / Vertex / Genkit model call + tool bindings
      return {
        taskId: task.id,
        role: task.role,
        completedAt: new Date().toISOString(),
        summary: \`Executed [\${task.role}] pipeline cleanly.\`,
      };
    })
  );

  // 3. Return verified payload (and sync status to Firestore / Neon DB)
  return NextResponse.json({
    runId,
    status: "completed",
    stepsExecuted: workerOutputs.length,
    results: workerOutputs,
  });
}`,
      systemPromptTitle: "Gemini Supervisor & Critic System Prompt",
      systemPrompt: `You are the Hatake IT Autonomous Workflow Supervisor powered by Gemini.
Your responsibility is to decompose the operator's business objective into 2–5 deterministic sub-tasks.

STRICT OPERATING RULES:
1. Output valid JSON matching the { "plan": [...], "riskLevel": "low" | "requires_approval" } schema.
2. Never invent external facts, IDs, or financial figures — invoke the provided read-only lookup tools first.
3. Any action that mutates external records, sends external messages, or exceeds threshold limits MUST set "riskLevel": "requires_approval" so the Firebase operator cockpit pauses for human sign-off.`,
      scopingQuestions: [
        "Which exact manual workflow is currently costing your team the most hours per week?",
        "Which internal systems (ERP, CRM, Postgres, Slack, Email) must the agents read from vs. write to?",
        "Which actions can run 100% autonomously vs. requiring a 1-click human approval gate?",
        "What is the acceptable latency (e.g., 3 seconds interactive vs. 45 seconds background report) and monthly token budget?",
      ],
      pricingCheatSheet: [
        {
          tier: "Pilot Single-Pipeline Agent",
          timeline: "2–3 Weeks",
          effortHours: "40–60 hrs",
          suggestedInvestment: "€4,500 – €7,500",
          deliverables: "1 autonomous workflow, 3 custom tool integrations, Firebase approval dashboard, Vercel deployment.",
        },
        {
          tier: "Multi-Agent Operations Suite",
          timeline: "4–6 Weeks",
          effortHours: "90–140 hrs",
          suggestedInvestment: "€11,000 – €18,500",
          deliverables: "Antigravity parallel worker mesh, Gemini critic guardrails, Neon DB compliance ledger, RBAC admin portal.",
        },
      ],
      masteryChecklist: [
        { id: "ag-1", label: "Understand Planner -> Parallel Worker -> Verifier agent topology" },
        { id: "ag-2", label: "Implement strict JSON/Zod tool schemas with iteration & cost caps" },
        { id: "ag-3", label: "Connect live step status updates to Cloud Firestore onSnapshot" },
        { id: "ag-4", label: "Add human-in-the-loop approval gate for high-impact mutations" },
        { id: "ag-5", label: "Verify production timeout & secret configuration on Vercel" },
      ],
    },
  },
  {
    id: "custom-rag-knowledge-systems",
    number: "02",
    title: "Custom RAG & Private Knowledge Systems",
    shortTitle: "Custom RAG & pgvector",
    tagline: "Zero-hallucination company assistants backed by pgvector on Neon DB",
    summary:
      "Vector databases (pgvector on Neon DB) connected to frontier LLMs for citation-grounded internal assistants, technical manual search, and citation-locked Q&A.",
    stackBadges: ["Neon DB", "pgvector", "Gemini", "Next.js", "Firebase"],
    latencyMetric: "Sub-15ms HNSW Vector Recall",
    roiMetric: "100% Source-Cited Answers",
    architectureStages: [
      {
        stage: "01. Document Ingestion & Chunking",
        component: "Semantic Markdown / PDF Chunker",
        detail:
          "Parses PDFs, docs, and wikis into 400–600 token overlapping semantic sections while preserving heading hierarchy and document ACL tags.",
      },
      {
        stage: "02. Vector Indexing (HNSW)",
        component: "Neon Serverless Postgres + pgvector",
        detail:
          "Stores dense vector embeddings alongside relational metadata (`tenant_id`, `role_scope`, `source_url`) indexed with HNSW cosine distance.",
      },
      {
        stage: "03. Hybrid Retrieval & Reranking",
        component: "Vector Cosine + Full-Text BM25",
        detail:
          "Combines semantic similarity with exact part-number/keyword matching, strictly filtered by the signed-in Firebase user's permissions.",
      },
      {
        stage: "04. Grounded Citation Synthesis",
        component: "Gemini Grounded Responder",
        detail:
          "Synthesizes answers strictly from retrieved chunks with clickable `[Source #]` citations — refusing to guess when confidence is below threshold.",
      },
    ],
    deliverablesList: [
      "Neon DB pgvector schema with HNSW cosine index & Drizzle ORM migrations",
      "Automated document ingestion, deduplication & re-indexing pipeline",
      "Permission-aware hybrid vector + keyword retrieval API",
      "Streaming chat interface with inline clickable source citations",
    ],
    idealUseCases: [
      "Internal engineering, legal & compliance policy assistants",
      "Industrial hardware & technical specification lookup portals",
      "Multi-tenant SaaS customer documentation copilots",
    ],
    academy: {
      plainEnglishConcept:
        "LLMs don't know a client's private PDFs, contracts, or product manuals — and fine-tuning is slow and still hallucinates. Retrieval-Augmented Generation (RAG) converts client documents into numeric meaning vectors stored in Neon DB (`pgvector`). When a user asks a question, we fetch the top 5 exact matching paragraphs in <15ms and instruct Gemini to answer ONLY using those paragraphs with inline citations.",
      underTheHoodFlow: [
        "Enable `CREATE EXTENSION IF NOT EXISTS vector;` in Neon DB and create a `knowledge_chunks` table with `embedding vector(768)`.",
        "Chunk uploaded docs by headings (500 tokens, 80-token overlap) -> compute embedding -> upsert into Neon DB.",
        "At query time: verify Firebase Auth token -> embed the user's question -> run SQL cosine similarity (`1 - (embedding <=> query_vec)`) filtered by `tenant_id`.",
        "Pass top chunks into Gemini with strict citation rules and stream tokens to the Next.js UI.",
      ],
      playbook: [
        {
          stepNumber: 1,
          title: "Enable pgvector & HNSW Index on Neon DB",
          tools: ["Neon DB", "Drizzle ORM"],
          detail:
            "Provision a Neon serverless Postgres database in `eu-north-1` or `eu-central-1`, enable `vector`, and create an HNSW index (`vector_cosine_ops`) for sub-15ms lookups.",
          commandOrPackage: "CREATE INDEX ON knowledge_chunks USING hnsw (embedding vector_cosine_ops);",
        },
        {
          stepNumber: 2,
          title: "Build Idempotent Ingestion & Chunking Script",
          tools: ["Next.js", "TypeScript"],
          detail:
            "Hash each source file (`sha256`) so unchanged files aren't re-embedded. Split by semantic markdown headers first, then token window.",
          commandOrPackage: "src/lib/rag/ingest.ts",
        },
        {
          stepNumber: 3,
          title: "Enforce Tenant & Role Filtering in SQL",
          tools: ["Firebase", "Neon DB"],
          detail:
            "Verify the caller's Firebase ID token on the server and include `WHERE allowed_role = $role` directly inside the Neon `pgvector` SQL query so private docs never leak across roles.",
          commandOrPackage: "src/app/api/rag/query/route.ts",
        },
        {
          stepNumber: 4,
          title: "Add Citation-Locked UI & Abstention Threshold",
          tools: ["Gemini", "Vercel"],
          detail:
            "If top cosine similarity < 0.72, return a clean 'No verified internal source found' response rather than letting the model improvise.",
          commandOrPackage: "SIMILARITY_FLOOR = 0.72",
        },
      ],
      starterCodeFilename: "src/lib/rag/searchNeonVectors.ts",
      starterCode: `import { neon } from "@neondatabase/serverless";

export interface RetrievedChunk {
  id: number;
  title: string;
  sourceUrl: string;
  content: string;
  similarity: number;
}

export async function searchPrivateKnowledge(
  queryEmbedding: number[],
  tenantId: string,
  minSimilarity = 0.72
): Promise<RetrievedChunk[]> {
  const sql = neon(process.env.DATABASE_URL!);
  const vectorLiteral = \`[\${queryEmbedding.join(",")}]\`;

  const rows = await sql\`
    SELECT
      id,
      title,
      source_url AS "sourceUrl",
      content,
      1 - (embedding <=> \${vectorLiteral}::vector) AS similarity
    FROM knowledge_chunks
    WHERE tenant_id = \${tenantId}
      AND 1 - (embedding <=> \${vectorLiteral}::vector) >= \${minSimilarity}
    ORDER BY embedding <=> \${vectorLiteral}::vector
    LIMIT 6;
  \`;

  return rows as RetrievedChunk[];
}`,
      systemPromptTitle: "Zero-Hallucination Citation-Locked RAG Prompt",
      systemPrompt: `You are a Private Knowledge Assistant engineered by Hatake IT.
Answer the user's question EXCLUSIVELY using the <VERIFIED_CONTEXT> chunks provided below.

RULES:
1. Every factual claim MUST end with an inline citation tag matching the chunk ID, e.g. [Source #12].
2. If the answer is not explicitly supported by <VERIFIED_CONTEXT>, state clearly: "The current verified knowledge base does not contain sufficient documentation to answer that."
3. Never extrapolate pricing, legal commitments, or specifications beyond the verbatim text.`,
      scopingQuestions: [
        "How many documents (PDFs, Word, Notion, Confluence, SQL tables) exist today, and how frequently do they change?",
        "Do different employee or customer roles have different read permissions on documents?",
        "Are queries mostly conceptual ('How does our warranty work?') or exact codes/SKUs ('Spec for valve HX-409') requiring hybrid keyword + vector search?",
        "Do you need an admin upload portal so non-technical staff can drag-and-drop new PDFs?",
      ],
      pricingCheatSheet: [
        {
          tier: "Focused Internal Knowledge Copilot",
          timeline: "2–3 Weeks",
          effortHours: "45–65 hrs",
          suggestedInvestment: "€5,000 – €8,500",
          deliverables: "Neon pgvector setup, PDF/Markdown ingestion pipeline, Firebase Auth login, citation-locked chat UI.",
        },
        {
          tier: "Enterprise Multi-Role Hybrid RAG Platform",
          timeline: "5–7 Weeks",
          effortHours: "110–160 hrs",
          suggestedInvestment: "€13,500 – €22,000",
          deliverables: "ACL-scoped hybrid vector + BM25 search, live admin document CMS, analytics on unanswered queries, evaluation suite.",
        },
      ],
      masteryChecklist: [
        { id: "rag-1", label: "Provision Neon DB with pgvector extension and HNSW cosine index" },
        { id: "rag-2", label: "Build heading-aware semantic chunker with SHA-256 deduplication" },
        { id: "rag-3", label: "Filter vector similarity queries by Firebase Auth role/tenant" },
        { id: "rag-4", label: "Enforce similarity threshold floor + mandatory [Source #] citations" },
        { id: "rag-5", label: "Benchmark retrieval accuracy against 25 golden test questions" },
      ],
    },
  },
  {
    id: "ai-powered-saas-web-apps",
    number: "03",
    title: "AI-Powered SaaS & Full-Stack Web Apps",
    shortTitle: "AI SaaS & Web Apps",
    tagline: "End-to-end Next.js platforms with real-time AI chat, voice & analytics",
    summary:
      "Production multi-tenant Next.js applications featuring embedded real-time AI copilots, voice interfaces, predictive telemetry, and subscription-ready architecture.",
    stackBadges: ["Next.js", "Firebase", "Neon DB", "Vercel", "Gemini"],
    latencyMetric: "Mobile-First 60fps UX",
    roiMetric: "Production-Ready Multi-Tenant SaaS",
    architectureStages: [
      {
        stage: "01. Mobile-First App Router Shell",
        component: "Next.js + Tailwind + Framer Motion",
        detail:
          "Responsive 375px-first interface with server-rendered shell, optimistic mutations, and zero layout shift.",
      },
      {
        stage: "02. Identity & Workspace Tenancy",
        component: "Firebase Auth (Google + Email/Password)",
        detail:
          "Instant social & credential onboarding with JWT session verification and workspace-level RBAC.",
      },
      {
        stage: "03. Embedded AI Copilot & Structured Actions",
        component: "Gemini Streaming + UI Generative Cards",
        detail:
          "Streams live AI responses and renders interactive React action widgets (charts, forecasts, editable drafts) directly in-app.",
      },
      {
        stage: "04. Dual Realtime + Relational Persistence",
        component: "Cloud Firestore + Neon PostgreSQL",
        detail:
          "Firestore synchronizes live presence & chat threads while Neon DB powers relational reporting, usage metering, and billing tiers.",
      },
    ],
    deliverablesList: [
      "Complete Next.js App Router SaaS codebase (TypeScript strict mode)",
      "Firebase Auth onboarding (Email/Password + Google OAuth) & workspace roles",
      "Embedded streaming AI assistant + predictive analytics dashboards",
      "Token metering, rate limiting & CI/CD deployment pipeline on Vercel",
    ],
    idealUseCases: [
      "Vertical AI SaaS products (PropTech, FinTech, LegalTech, HealthOps)",
      "Client-facing intelligence portals & executive telemetry cockpits",
      "Collaborative creator & team productivity workspaces",
    ],
    academy: {
      plainEnglishConcept:
        "A winning AI SaaS is 20% model prompt and 80% product engineering: fast authentication, tenant data isolation, streaming UI that feels instantaneous on mobile, usage quotas so power users don't burn margin, and structured persistence. Hatake IT pairs Firebase (instant Auth + live Firestore sync) with Neon DB (relational analytics & metering) on Next.js + Vercel.",
      underTheHoodFlow: [
        "User authenticates via Firebase Google Sign-In or Email/Password -> ID token sent in `Authorization: Bearer <jwt>`.",
        "Next.js API route verifies token, checks remaining monthly AI credits in Neon DB / Firestore, and opens a streaming response.",
        "AI output streams incrementally to the browser while saving the completed conversation turn and token usage atomically.",
        "Dashboard charts and workspace state update live across mobile and desktop tabs without manual page refreshes.",
      ],
      playbook: [
        {
          stepNumber: 1,
          title: "Initialize Next.js App Router + Firebase Auth Provider",
          tools: ["Next.js", "Firebase"],
          detail:
            "Create a global React AuthContext wrapping `onAuthStateChanged`, offering both Google Sign-In and Email/Password flows with clean loading skeletons.",
          commandOrPackage: "src/lib/firebase.ts",
        },
        {
          stepNumber: 2,
          title: "Model Relational Tenancy & Token Quotas in Drizzle + Firestore",
          tools: ["Neon DB", "Cloud Firestore"],
          detail:
            "Track `workspaces`, `memberships`, and `ai_usage_ledger` in Neon DB while keeping active collaborative threads in Firestore with owner-scoped security rules.",
          commandOrPackage: "npm run db:push",
        },
        {
          stepNumber: 3,
          title: "Build Streaming Copilot & Structured UI Responses",
          tools: ["Gemini", "Framer Motion"],
          detail:
            "Use `ReadableStream` / Server-Sent Events so the first AI words appear in <200ms on mobile, accompanied by interactive confirmation buttons.",
          commandOrPackage: "src/app/api/copilot/stream/route.ts",
        },
        {
          stepNumber: 4,
          title: "Harden Rate Limits, Security Rules & Vercel Preview CI",
          tools: ["GitHub", "Vercel", "Firebase"],
          detail:
            "Audit `firestore.rules` against privilege escalation, enforce per-user rate limits, and verify `next build` passes cleanly before promoting to production.",
          commandOrPackage: "npx -y firebase-tools@latest deploy --only firestore:rules",
        },
      ],
      starterCodeFilename: "src/lib/saas/quotaGuard.ts",
      starterCode: `export interface WorkspaceQuota {
  workspaceId: string;
  plan: "starter" | "pro" | "enterprise";
  tokensUsedThisMonth: number;
  monthlyTokenLimit: number;
}

export function assertQuotaAvailable(quota: WorkspaceQuota, estimatedTokens = 2000) {
  const remaining = quota.monthlyTokenLimit - quota.tokensUsedThisMonth;
  if (remaining < estimatedTokens) {
    throw new Error(
      \`Monthly AI capacity reached for plan [\${quota.plan}]. Upgrade workspace tier to continue.\`
    );
  }
  return {
    allowed: true,
    remainingAfterCall: remaining - estimatedTokens,
  };
}`,
      systemPromptTitle: "Embedded SaaS Product Copilot Prompt",
      systemPrompt: `You are the embedded AI Product Copilot inside a Hatake IT SaaS platform.
You have read-only access to the authenticated user's current workspace metrics and recent activity.

GUIDELINES:
- Be concise, analytical, and action-oriented (Nordic precision: zero fluff).
- Format metrics in clean Markdown tables or bullet takeaways.
- When recommending an in-app configuration change, emit an actionable JSON block fenced as \`\`\`action { "type": "...", "payload": {...} } \`\`\` so the UI renders a 1-click Apply button.`,
      scopingQuestions: [
        "Is this a brand-new SaaS MVP launch or adding AI capabilities into an existing web platform?",
        "Will accounts be individual users (B2C) or multi-seat company workspaces (B2B) with Admin/Member roles?",
        "How will you monetize AI usage (tiered monthly subscriptions, seat-based pricing, or usage credits)?",
        "What primary mobile workflows must work effortlessly on a 375px phone screen?",
      ],
      pricingCheatSheet: [
        {
          tier: "AI SaaS MVP Launchpad",
          timeline: "4–6 Weeks",
          effortHours: "100–140 hrs",
          suggestedInvestment: "€12,000 – €19,000",
          deliverables: "Mobile-first Next.js app, Firebase Auth (Google + Email), core AI feature + streaming UI, Neon DB + Firestore backend, Vercel production deploy.",
        },
        {
          tier: "Full Multi-Tenant Commercial SaaS",
          timeline: "8–12 Weeks",
          effortHours: "200–280 hrs",
          suggestedInvestment: "€24,000 – €38,000",
          deliverables: "Team workspaces & RBAC, metered billing & quota engine, predictive analytics HUD, admin back-office CMS, CI/CD test suite.",
        },
      ],
      masteryChecklist: [
        { id: "saas-1", label: "Configure Firebase Auth (Email/Password + Google OAuth) & workspace RBAC" },
        { id: "saas-2", label: "Design dual persistence: Firestore real-time state + Neon DB analytics" },
        { id: "saas-3", label: "Implement sub-200ms token streaming with mobile-optimized UI states" },
        { id: "saas-4", label: "Add per-tenant token metering and monthly quota circuit breakers" },
        { id: "saas-5", label: "Pass full Firestore security rules audit and production next build" },
      ],
    },
  },
  {
    id: "multimodal-generative-media",
    number: "04",
    title: "Multimodal & Generative Media Pipelines",
    shortTitle: "Multimodal & 3D Media",
    tagline: "Automated image, video, 3D WebGL asset & audio synthesis workflows",
    summary:
      "Automated image, video, 3D WebGL asset, and spatial audio generation workflows integrated directly into interactive storefronts, games, and brand platforms.",
    stackBadges: ["3D Animations", "Gemini", "Firebase", "Vercel", "Three.js"],
    latencyMetric: "Async Queue + Live Preview",
    roiMetric: "Asset throughput — measured per project",
    architectureStages: [
      {
        stage: "01. Multimodal Prompt & Reference Intake",
        component: "Gemini Vision & Style Conditioning",
        detail:
          "Analyzes reference imagery, brand palettes, or CAD/sketch inputs to produce locked style-consistent generation specs.",
      },
      {
        stage: "02. Asynchronous Media Synthesis Queue",
        component: "Serverless Job Worker + Webhook Callback",
        detail:
          "Dispatches non-blocking image, audio, video, or PBR texture generation jobs without tying up browser connections.",
      },
      {
        stage: "03. Optimization & CDN Distribution",
        component: "WebP/AVIF + Draco GLTF Compression",
        detail:
          "Automatically compresses textures and 3D meshes for instant mobile loading and caches assets on edge storage.",
      },
      {
        stage: "04. Interactive WebGL / Three.js Stage",
        component: "React Three Fiber Live Viewport",
        detail:
          "Renders generated textures, holographic cards, or 3D models at 60fps in-browser with touch orbit controls.",
      },
    ],
    deliverablesList: [
      "Brand-consistent prompt conditioning & vision QA pipeline",
      "Non-blocking generation queue with real-time Firestore progress bars",
      "Automated WebP/AVIF & GLTF/Draco asset optimization pipeline",
      "Interactive React Three Fiber 3D viewer / configurator integration",
    ],
    idealUseCases: [
      "3D product customizers & interactive holographic card/collectible studios",
      "Automated e-commerce lifestyle photography & localized ad variants",
      "Game worldbuilding lore, portrait, and voice/audio asset pipelines",
    ],
    academy: {
      plainEnglishConcept:
        "Generative media (high-res images, 3D textures, video, voice) takes 4–40 seconds per asset — which will timeout standard web requests if done synchronously. The production pattern is an Async Job Pipeline: accept the user's brief, create a Firestore job doc (`status: 'processing'`), run Gemini prompt enrichment + media synthesis in the background, optimize the output file size, and push the ready URL live to the user's 3D/2D canvas.",
      underTheHoodFlow: [
        "Client submits brief or reference image -> API creates `media_jobs/{jobId}` in Firestore.",
        "Gemini expands brief into a deterministic art-direction spec (lighting, camera lens, palette hexes, negative constraints).",
        "Media worker generates asset -> compresses to WebP / Draco `.glb` -> stores public CDN URL.",
        "Firestore `onSnapshot` fires on client -> React Three Fiber or Framer Motion reveals the asset smoothly.",
      ],
      playbook: [
        {
          stepNumber: 1,
          title: "Build Brand Style-Lock Conditioning Layer",
          tools: ["Gemini", "TypeScript"],
          detail:
            "Create reusable JSON style presets (color tokens, camera focal length, lighting rig) so every generated asset matches the client's brand identity.",
          commandOrPackage: "src/lib/media/stylePresets.ts",
        },
        {
          stepNumber: 2,
          title: "Implement Async Job State in Cloud Firestore",
          tools: ["Firebase", "Next.js"],
          detail:
            "Track `queued -> conditioning -> rendering -> optimizing -> complete` states in Firestore so mobile users get instant visual feedback.",
          commandOrPackage: "media_jobs/{jobId}",
        },
        {
          stepNumber: 3,
          title: "Compress Assets for 60fps Mobile Rendering",
          tools: ["3D Animations", "Vercel"],
          detail:
            "Cap mobile WebGL texture maps to `1024x1024` or `2048x2048`, use adaptive `dpr={[1, 1.75]}`, and provide automatic static fallbacks for `prefers-reduced-motion`.",
          commandOrPackage: "<Canvas dpr={[1, 1.75]} />",
        },
        {
          stepNumber: 4,
          title: "Mount Interactive React Three Fiber Preview Stage",
          tools: ["Three.js", "@react-three/fiber", "@react-three/drei"],
          detail:
            "Dynamically import (`next/dynamic` with `ssr: false`) the 3D canvas so initial HTML paints immediately while WebGL hydrates seamlessly.",
          commandOrPackage: "dynamic(() => import('@/components/Stage3D'), { ssr: false })",
        },
      ],
      starterCodeFilename: "src/lib/media/styleConditioner.ts",
      starterCode: `export interface BrandStylePreset {
  id: string;
  palette: string[];
  lighting: string;
  materialFinish: string;
}

export const NORDIC_OBSIDIAN_PRESET: BrandStylePreset = {
  id: "nordic-obsidian",
  palette: ["#050B14", "#0B192C", "#38BDF8", "#E2E8F0"],
  lighting: "Crisp rim lighting, subtle volumetric cyan edge glow, studio dark slate backdrop",
  materialFinish: "Brushed anodized aluminum, frosted obsidian glass, precision micro-circuit etching",
};

export function buildConditionedMediaPrompt(subject: string, preset = NORDIC_OBSIDIAN_PRESET): string {
  return [
    \`Subject: \${subject.trim()}\`,
    \`Palette Lock: \${preset.palette.join(", ")}\`,
    \`Lighting: \${preset.lighting}\`,
    \`Materiality: \${preset.materialFinish}\`,
    "Composition: Centered hero framing, clean negative space, zero watermark or text artifacts.",
  ].join(" | ");
}`,
      systemPromptTitle: "Multimodal Art-Direction & Vision QA Prompt",
      systemPrompt: `You are the Hatake IT Multimodal Art Director powered by Gemini.
Transform the user's raw asset request into a deterministic production specification JSON:
{
  "conditionedPrompt": "...",
  "aspectRatio": "16:9" | "1:1" | "4:5",
  "pbrMapHints": { "roughness": 0.25, "metalness": 0.85 },
  "qaChecklist": ["brand_palette_match", "no_garbled_typography", "clean_silhouette"]
}
Always preserve the client's locked brand palette and lighting constraints.`,
      scopingQuestions: [
        "Which media modalities are core to the workflow: 2D product imagery, 3D WebGL textures/models, video clips, or voice/audio?",
        "How strict is brand consistency (e.g., exact product SKU geometry vs. creative background/environment generation)?",
        "What volume of assets will be generated per day, and do outputs require a human moderation queue before going public?",
        "Must generated assets load interactively inside a mobile 3D viewer on cellular connections?",
      ],
      pricingCheatSheet: [
        {
          tier: "Automated Brand Media Studio",
          timeline: "3–5 Weeks",
          effortHours: "70–100 hrs",
          suggestedInvestment: "€8,500 – €14,000",
          deliverables: "Style-locked generation pipeline, async Firestore queue, moderation gallery, CDN optimization.",
        },
        {
          tier: "Interactive 3D WebGL + Generative Asset Platform",
          timeline: "6–9 Weeks",
          effortHours: "140–210 hrs",
          suggestedInvestment: "€17,500 – €28,000",
          deliverables: "Custom React Three Fiber 60fps 3D stage, live generative texture/shader mapping, mobile fallback pipeline, full CMS.",
        },
      ],
      masteryChecklist: [
        { id: "mm-1", label: "Author deterministic style-preset JSON conditioners in Gemini" },
        { id: "mm-2", label: "Build non-blocking media job queue with live Firestore progress states" },
        { id: "mm-3", label: "Enforce WebP/AVIF & texture size caps for instant mobile loading" },
        { id: "mm-4", label: "Lazy-load React Three Fiber canvas via next/dynamic (ssr: false)" },
        { id: "mm-5", label: "Verify 60fps mobile performance and prefers-reduced-motion fallback" },
      ],
    },
  },
  {
    id: "intelligent-ecommerce-b2b-automation",
    number: "05",
    title: "Intelligent E-Commerce & B2B Automation",
    shortTitle: "E-Commerce & B2B AI",
    tagline: "AI pricing engines, demand forecasting, smart catalog search & B2B support",
    summary:
      "AI-driven B2B tier pricing calculators, inventory demand forecasting, automated order support agents, and semantic catalog search built for high-margin commerce.",
    stackBadges: ["Neon DB", "Next.js", "Gemini", "Firebase", "Vercel"],
    latencyMetric: "< 50ms Semantic SKU Lookup",
    roiMetric: "Conversion lift — measured after launch",
    architectureStages: [
      {
        stage: "01. Natural-Language & Visual Catalog Search",
        component: "Neon DB Hybrid SKU + Vector Search",
        detail:
          "Matches buyer intent ('waterproof Nordicinsulated curtain 240cm' or bulk CSV BOM uploads) directly to exact in-stock SKUs.",
      },
      {
        stage: "02. Dynamic Margin & Tier Pricing Engine",
        component: "Deterministic Pricing Rules + AI Quote Builder",
        detail:
          "Calculates volume discounts, freight brackets, currency conversion, and margin floors deterministically — never letting an LLM guess math.",
      },
      {
        stage: "03. Predictive Stock & Reorder Signals",
        component: "Neon PostgreSQL Time-Series + Gemini Analysis",
        detail:
          "Detects velocity spikes, seasonal lead-time risks, and dead-stock bundles for purchasing teams.",
      },
      {
        stage: "04. 24/7 Order-Aware Support & RMA Triage",
        component: "Authenticated Order Lookup Tooling",
        detail:
          "Resolves shipment tracking, invoice copies, and wholesale quote inquiries automatically with instant escalation for edge cases.",
      },
    ],
    deliverablesList: [
      "Semantic + faceted instant product catalog search engine",
      "Automated B2B BOM / bulk quote parser & tiered margin calculator",
      "Inventory velocity & reorder forecasting dashboard",
      "Order-aware AI customer & wholesale support assistant",
    ],
    idealUseCases: [
      "B2B wholesale portals (`b2b.hatake.shop` pattern) with complex volume pricing",
      "High-SKU specialty retail & Pan-European D2C storefronts",
      "Custom dimension / configurable product quoting engines",
    ],
    academy: {
      plainEnglishConcept:
        "The golden rule of E-Commerce & B2B AI: use Gemini AI to understand messy human inputs (a buyer pasting a 40-line email list of items or asking 'which bracket fits a 38mm rail?') and map them to exact SKU IDs in Neon DB — then execute ALL pricing, VAT, discount tiers, and margin floors in deterministic TypeScript/SQL math so quotes are 100.00% accurate to the cent.",
      underTheHoodFlow: [
        "Buyer types natural query or uploads a CSV/text request -> Gemini extracts structured `{ query, quantity, constraints }[]`.",
        "Neon DB hybrid query matches each line item to exact `sku_id`, live stock count, and wholesale tier table.",
        "Deterministic TypeScript pricing engine computes unit price, tier break, shipping weight, and enforces minimum margin floor.",
        "Draft quote saves to Firestore/Neon DB for instant buyer checkout or 1-click sales rep approval.",
      ],
      playbook: [
        {
          stepNumber: 1,
          title: "Index Product Catalog & Tier Pricing Tables in Neon DB",
          tools: ["Neon DB", "Drizzle ORM"],
          detail:
            "Store `products`, `price_tiers` (`min_qty`, `unit_price_cents`, `margin_floor_pct`), and semantic search embeddings in Neon PostgreSQL.",
          commandOrPackage: "src/db/commerceSchema.ts",
        },
        {
          stepNumber: 2,
          title: "Separate AI Intent Extraction from Deterministic Math",
          tools: ["Gemini", "TypeScript"],
          detail:
            "Have Gemini output `{ skuCandidates, requestedQty }` JSON only. Compute totals in integer cents (`unitCents * qty`) inside tested TypeScript functions.",
          commandOrPackage: "src/lib/commerce/calculateQuote.ts",
        },
        {
          stepNumber: 3,
          title: "Gate Wholesale Portals with Firebase Merchant Auth",
          tools: ["Firebase", "Next.js"],
          detail:
            "Authenticate B2B buyers with Firebase Auth and bind their merchant tier (`silver`, `gold`, `distributor`) to server-verified pricing rules.",
          commandOrPackage: "merchantTier in Firestore",
        },
        {
          stepNumber: 4,
          title: "Cache Public Catalog Views at the Vercel Edge",
          tools: ["Vercel", "Next.js"],
          detail:
            "Use ISR / tag-based revalidation (`revalidateTag('catalog')`) so product pages load in <45ms while stock mutations purge stale caches instantly.",
          commandOrPackage: "revalidateTag('catalog')",
        },
      ],
      starterCodeFilename: "src/lib/commerce/calculateB2BQuote.ts",
      starterCode: `export interface TierBracket {
  minQty: number;
  unitPriceCents: number;
}

export function calculateDeterministicLineTotal(
  qty: number,
  costCents: number,
  brackets: TierBracket[],
  minMarginRatio = 0.22
) {
  const applicable = [...brackets]
    .sort((a, b) => b.minQty - a.minQty)
    .find((b) => qty >= b.minQty) ?? brackets[0];

  // Enforce hard margin floor so automated quotes never sell below threshold
  const floorUnitCents = Math.ceil(costCents / (1 - minMarginRatio));
  const finalUnitCents = Math.max(applicable.unitPriceCents, floorUnitCents);

  return {
    qty,
    unitPriceCents: finalUnitCents,
    lineTotalCents: finalUnitCents * qty,
    marginProtected: finalUnitCents > applicable.unitPriceCents,
  };
}`,
      systemPromptTitle: "B2B Quote Parser & Catalog Matcher Prompt",
      systemPrompt: `You are the Hatake IT B2B Commerce Intake Parser.
Extract every requested product line item from the buyer's message into strict JSON:
{
  "items": [{ "rawDescription": "...", "normalizedSearchQuery": "...", "quantity": 1, "notes": "" }],
  "deliveryCountryIso": "SE",
  "urgency": "standard" | "express"
}
CRITICAL: Never output or invent prices, discounts, or totals. All pricing is computed downstream by the deterministic pricing engine.`,
      scopingQuestions: [
        "Where does your master product catalog and live inventory currently live (Shopify, WooCommerce, custom Postgres, ERP)?",
        "How many SKUs do you carry, and do B2B customers negotiate custom tier pricing or volume brackets?",
        "What percentage of customer/wholesale inquiries are repetitive order-status, spec-matching, or quote requests?",
        "What minimum gross-margin guardrails must the automated quoting engine strictly enforce?",
      ],
      pricingCheatSheet: [
        {
          tier: "Smart Catalog Search & Support Agent",
          timeline: "3–4 Weeks",
          effortHours: "55–80 hrs",
          suggestedInvestment: "€6,500 – €10,500",
          deliverables: "Hybrid semantic SKU search, order-aware customer assistant, analytics on search-to-cart conversions.",
        },
        {
          tier: "Full B2B Wholesale & Dynamic Quoting Portal",
          timeline: "6–8 Weeks",
          effortHours: "130–190 hrs",
          suggestedInvestment: "€15,500 – €25,000",
          deliverables: "Merchant-gated B2B portal, AI BOM quote builder + deterministic tier engine, demand forecast HUD, ERP/webhook sync.",
        },
      ],
      masteryChecklist: [
        { id: "ec-1", label: "Separate LLM intent extraction from integer-cent deterministic pricing math" },
        { id: "ec-2", label: "Enforce hard gross-margin floor checks on all automated B2B quotes" },
        { id: "ec-3", label: "Index SKU catalog in Neon DB for hybrid keyword + vector lookup" },
        { id: "ec-4", label: "Bind merchant pricing tiers securely to verified Firebase Auth sessions" },
        { id: "ec-5", label: "Configure Vercel tag-based cache revalidation for sub-50ms storefront TTFB" },
      ],
    },
  },
  {
    id: "edge-ai-serverless-inference",
    number: "06",
    title: "Edge AI & Serverless Inference",
    shortTitle: "Edge AI & Streaming",
    tagline: "Ultra-low-latency streaming AI APIs deployed on Vercel Edge Functions",
    summary:
      "Ultra-low-latency streaming AI endpoints, intelligent request routers, semantic edge caches, and token-protected gateways deployed across Vercel's global Edge network.",
    stackBadges: ["Vercel", "Gemini", "Next.js", "Neon DB", "GitHub"],
    latencyMetric: "< 35ms Edge Gateway Overhead",
    roiMetric: "Inference cost — measured per workload",
    architectureStages: [
      {
        stage: "01. Edge Authentication & Rate Shield",
        component: "Vercel Edge Middleware + JWT Verify",
        detail:
          "Validates cryptographic tokens, enforces sliding-window IP/tenant rate limits, and blocks abusive bots at the nearest regional POP.",
      },
      {
        stage: "02. Semantic Cache & Complexity Router",
        component: "Tiered Model Routing Engine",
        detail:
          "Serves instant cached responses for frequent canonical queries and routes simple classifications vs. deep reasoning to optimal Gemini tiers.",
      },
      {
        stage: "03. Web-Standard ReadableStream SSE",
        component: "Vercel Edge Function Streaming",
        detail:
          "Streams chunked SSE tokens directly from model upstream to mobile/web clients with zero buffering lag.",
      },
      {
        stage: "04. Non-Blocking Telemetry & Cost Attribution",
        component: "Next.js waitUntil / after() -> Neon DB",
        detail:
          "Records latency percentiles, cache hit ratios, and token spend asynchronously after the final stream byte finishes.",
      },
    ],
    deliverablesList: [
      "Global Vercel Edge AI gateway with Web-Crypto JWT verification",
      "Intelligent model router & semantic response cache",
      "Zero-buffering SSE token streaming client & server SDK",
      "Asynchronous latency, cost & fallback observability pipeline",
    ],
    idealUseCases: [
      "High-traffic consumer AI features requiring instant first-token paint",
      "Multi-region API gateways reducing frontier LLM inference spend by 40%+",
      "Real-time autocomplete, inline writing/coding assistants, and live translation",
    ],
    academy: {
      plainEnglishConcept:
        "Traditional servers cold-start slowly and buffer responses before sending anything to the user's phone. Vercel Edge Functions boot in milliseconds across global data centers (including Stockholm/Europe) using Web-Standard `Request`/`Response` streams. By adding an Edge Router in front of Gemini, you reject unauthenticated traffic instantly, answer repeat questions from cache in 20ms, stream new answers word-by-word, and log analytics asynchronously after the user already has their answer.",
      underTheHoodFlow: [
        "Request hits nearest Vercel Edge POP -> Web Crypto verifies token & sliding-window rate limit in <5ms.",
        "Router computes complexity score: cached hit returns immediately; fast intent routes to lightweight tier; complex synthesis routes to Gemini High.",
        "Edge route opens a `TransformStream` / `ReadableStream` piping SSE chunks directly to the browser.",
        "`waitUntil()` logs token usage and p95 latency to Neon DB over HTTP (`@neondatabase/serverless`) without adding 1ms to user wait time.",
      ],
      playbook: [
        {
          stepNumber: 1,
          title: "Create Web-Standard Edge Streaming Route",
          tools: ["Vercel", "Next.js"],
          detail:
            "Export `export const runtime = 'edge';` in your route handler and use only Web-Standard APIs (`fetch`, `crypto.subtle`, `TextEncoder`, `ReadableStream`) — no heavy Node-only binaries.",
          commandOrPackage: "export const runtime = 'edge';",
        },
        {
          stepNumber: 2,
          title: "Add Tiered Model Routing & Automatic Fallback",
          tools: ["Gemini", "Antigravity"],
          detail:
            "Classify prompt intent (or length/tool count) to route trivial formatting tasks cheaply while reserving deep Gemini reasoning for complex synthesis, with automatic retry fallback on 429/503.",
          commandOrPackage: "src/lib/edge/modelRouter.ts",
        },
        {
          stepNumber: 3,
          title: "Use HTTP Serverless Driver for Edge Database Writes",
          tools: ["Neon DB"],
          detail:
            "Traditional TCP Postgres pools fail on Edge runtimes. `@neondatabase/serverless` communicates over fetch/HTTP, making Edge database reads and telemetry writes effortless.",
          commandOrPackage: "import { neon } from '@neondatabase/serverless';",
        },
        {
          stepNumber: 4,
          title: "Instrument Client AbortController & Progressive Rendering",
          tools: ["Next.js", "TypeScript"],
          detail:
            "Always wire `AbortController` on the client so if a mobile user navigates away or taps 'Stop Generating', upstream token generation halts immediately.",
          commandOrPackage: "signal: abortController.signal",
        },
      ],
      starterCodeFilename: "src/app/api/edge-ai/stream/route.ts",
      starterCode: `export const runtime = "edge";

export async function POST(req: Request) {
  const { prompt } = await req.json();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const chunks = [
        "⚡ [Edge POP:arn1 Stockholm] ",
        "Routing request to Gemini reasoning core...\\n\\n",
        \`Verified synthesis for: "\${String(prompt).slice(0, 80)}"\`,
      ];

      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(\`data: \${JSON.stringify({ text: chunk })}\\n\\n\`));
        await new Promise((r) => setTimeout(r, 45));
      }
      controller.enqueue(encoder.encode("data: [DONE]\\n\\n"));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}`,
      systemPromptTitle: "Ultra-Concise Low-Latency Edge Streaming Prompt",
      systemPrompt: `You are a low-latency Edge Inference Engine engineered by Hatake IT.
Begin your response immediately with the highest-signal answer — zero preamble ("Sure, I can help with that!").
Keep token density high, structure outputs cleanly, and respect the caller's max_tokens budget.`,
      scopingQuestions: [
        "Where are your primary end-users geographically located (Nordics, EU-wide, global), and what is your target time-to-first-token?",
        "What is your current or projected monthly LLM API bill, and what share of queries are repetitive or classification-heavy?",
        "Do you need automatic failover across multiple model endpoints to guarantee 99.99% uptime?",
        "Are responses consumed by a browser UI (SSE streaming) or third-party B2B customer webhooks/SDKs?",
      ],
      pricingCheatSheet: [
        {
          tier: "Edge Streaming Gateway & Cost Optimizer",
          timeline: "2–3 Weeks",
          effortHours: "40–60 hrs",
          suggestedInvestment: "€4,800 – €8,000",
          deliverables: "Vercel Edge SSE gateway, JWT & rate-limit shield, tiered Gemini router, Neon HTTP usage telemetry.",
        },
        {
          tier: "Global Multi-Region AI API Platform",
          timeline: "5–7 Weeks",
          effortHours: "110–155 hrs",
          suggestedInvestment: "€14,000 – €21,500",
          deliverables: "Semantic caching layer, multi-provider automatic failover, issued customer API keys, real-time latency & spend dashboard.",
        },
      ],
      masteryChecklist: [
        { id: "edge-1", label: "Build Web-Standard Edge SSE streaming route (runtime = 'edge')" },
        { id: "edge-2", label: "Implement Web-Crypto auth & sliding-window rate limiting at the Edge" },
        { id: "edge-3", label: "Add complexity router + semantic cache to cut inference costs 40%+" },
        { id: "edge-4", label: "Wire @neondatabase/serverless HTTP driver for non-blocking telemetry" },
        { id: "edge-5", label: "Connect client AbortController to cancel upstream token generation cleanly" },
      ],
    },
  },
];
