import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Start a project — book an architecture review",
  description:
    "Send a brief and get a technical scoping outline from the person who writes the code. Engagements start at €4 000; replies within one business day.",
  alternates: { canonical: "/inquire" },
  openGraph: {
    title: "Start a project with Hatake IT",
    description:
      "Direct line to the founder. Technical scoping outline within one business day.",
    url: "/inquire",
  },
};

export default function InquireLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
