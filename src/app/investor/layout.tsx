import type { Metadata } from "next";

/**
 * Deliberately excluded from search results and the sitemap while the
 * contribution terms are reviewed. Remove the robots block only once counsel
 * has cleared the public offering language.
 */
export const metadata: Metadata = {
  title: "Investor relations",
  robots: { index: false, follow: false, nocache: true },
  alternates: { canonical: "/investor" },
};

export default function InvestorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
