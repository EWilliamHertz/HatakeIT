import type { Metadata } from "next";
import type { Viewport } from "next";

export const viewport: Viewport = {
  themeColor: "#050B14",
  width: "device-width",
  initialScale: 1,
};

/** Falls back to the production domain rather than a firebaseapp.com preview URL. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://hatake.it"
).replace(/\/$/, "");

const SITE_NAME = "Hatake IT — Nordic Technology";
const SITE_DESCRIPTION =
  "Hatake IT is a founder-led Swedish studio building production Next.js platforms, browser-native 3D experiences and evidence-grounded AI systems. 25 live deployments, shipped and maintained in-house.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: "%s | Hatake IT",
  },
  description: SITE_DESCRIPTION,
  applicationName: "Hatake IT",
  authors: [{ name: "Ernst-William Hertz", url: SITE_URL }],
  creator: "Ernst-William Hertz",
  publisher: "Hatake IT",
  alternates: {
    canonical: "/",
    languages: { en: "/", sv: "/sv", "zh-CN": "/zh", "x-default": "/" },
  },
  icons: {
    icon: "/images/hatake-it-mark-2026.png",
    apple: "/images/hatake-it-mark-2026.png",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    type: "website",
    siteName: "Hatake IT",
    locale: "en_GB",
    url: SITE_URL,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/images/hatake-it-brand-2026.jpg",
        width: 1600,
        height: 900,
        alt: "Hatake IT — Nordic Technology",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: ["/images/hatake-it-brand-2026.jpg"],
  },
};

/**
 * Organization + ProfessionalService structured data. Only facts that appear on
 * the site itself — no invented address, ratings or social profiles.
 */
export const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": ["Organization", "ProfessionalService"],
  "@id": `${SITE_URL}/#organization`,
  name: "Hatake IT",
  alternateName: "Hatake IT — Nordic Technology",
  url: SITE_URL,
  logo: `${SITE_URL}/images/hatake-it-mark-2026.png`,
  image: `${SITE_URL}/images/hatake-it-brand-2026.jpg`,
  email: "hello@hatake.it",
  description: SITE_DESCRIPTION,
  founder: {
    "@type": "Person",
    name: "Ernst-William Hertz",
  },
  foundingLocation: {
    "@type": "Place",
    name: "Sweden",
  },
  areaServed: [
    { "@type": "Country", name: "Sweden" },
    { "@type": "Place", name: "European Union" },
  ],
  knowsAbout: [
    "Next.js",
    "TypeScript",
    "Firebase",
    "Cloud Firestore",
    "Google Cloud",
    "Neon Postgres",
    "React Three Fiber",
    "WebGL",
    "Applied AI",
  ],
  makesOffer: [
    {
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: "Full-stack web platform engineering",
      },
    },
    {
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: "Browser-native 3D and interactive experiences",
      },
    },
    {
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: "Applied AI and agentic workflow engineering",
      },
    },
  ],
};
