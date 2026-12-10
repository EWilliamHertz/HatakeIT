import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Capabilities — the engineering stack behind every build",
  description:
    "Edge delivery, serverless Postgres, Firebase real-time state, WebGL and applied AI — explained as the guarantees technical buyers actually evaluate.",
  alternates: {
    canonical: "/capabilities",
    languages: {
      en: "/capabilities",
      sv: "/sv/capabilities",
      "zh-CN": "/zh/capabilities",
      "x-default": "/capabilities",
    },
  },
};

export default function CapabilitiesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
