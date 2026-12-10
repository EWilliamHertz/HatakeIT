import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portfolio — 25 live production deployments",
  description:
    "Swedish TCG retail, browser-native games, financial workspaces and brand storefronts — every build linked to the URL it is actually served from.",
  alternates: { canonical: "/portfolio" },
  openGraph: {
    title: "Hatake IT Portfolio — 25 live production deployments",
    description:
      "Client production, proprietary ventures and prototypes, each linked to its live deployment.",
    url: "/portfolio",
  },
};

export default function PortfolioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
