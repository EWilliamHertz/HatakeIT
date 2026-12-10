import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Produktionsklara webbplattformar och 3D i webbläsaren",
  description:
    "Hatake IT är en grundarledd svensk studio. 25 driftsatta lösningar — svensk detaljhandel, webbläsarspel och finansiella arbetsytor — designade, byggda och underhållna av ingenjören du pratar med. Fastpris från 1 699 kr, skräddarsytt från 5 000 €.",
  alternates: {
    canonical: "/sv",
    languages: { en: "/", sv: "/sv", "zh-CN": "/zh", "x-default": "/" },
  },
  openGraph: {
    locale: "sv_SE",
    title: "Hatake IT — Produktionsklara webbplattformar och 3D",
    description:
      "Grundarledd svensk studio. 25 driftsatta lösningar, webbläsarspel och AI-system som vilar på verifierbara källor.",
    url: "/sv",
  },
};

export default function SwedishLayout({ children }: { children: React.ReactNode }) {
  return children;
}
