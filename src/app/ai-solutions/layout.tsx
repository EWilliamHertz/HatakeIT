import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Solutions — evidence-grounded agentic systems",
  description:
    "Six engineering blueprints for retrieval, verification, refusal states and audit logging — built to EU AI Act Article 50 transparency expectations.",
  alternates: { canonical: "/ai-solutions" },
  openGraph: {
    title: "Hatake IT AI Solutions — agentic systems that can be audited",
    description:
      "Retrieval, verification and audit trails designed for production, not demos.",
    url: "/ai-solutions",
  },
};

export default function AiSolutionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
