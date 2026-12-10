import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Store — hardware, fixed-scope builds and branding",
  description:
    "Swedish-stock peripherals and fixed-scope website packages, priced in SEK with 25% VAT shown both ways. Custom engineering engagements start at €4 000.",
  alternates: { canonical: "/store" },
  openGraph: {
    title: "Hatake IT Store — hardware & fixed-scope builds",
    description:
      "Peripherals from Swedish stock, fixed-scope site packages, and a clear path to custom engineering.",
    url: "/store",
  },
};

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
