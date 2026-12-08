import type { Metadata, Viewport } from "next";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/600.css";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const viewport: Viewport = {
  themeColor: "#050B14",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://hatakeit.firebaseapp.com"),
  title: {
    default: "Hatake IT — Nordic Technology | Autonomous AI & Web Engineering",
    template: "%s | Hatake IT — Nordic Technology",
  },
  description:
    "Hatake IT (Nordic Technology) is an anonymous Nordic software engineering and autonomous AI studio specializing in Next.js, 3D WebGL, Firebase, Vercel, Neon DB, Antigravity, and Carbon.",
  icons: {
    icon: "/images/hatake-it-icon.png",
    apple: "/images/hatake-it-icon.png",
  },
  openGraph: {
    title: "Hatake IT — Nordic Technology",
    description:
      "Nordic Precision. Autonomous AI & Full-Stack Web Engineering.",
    type: "website",
    images: ["/images/hatake-it-logo.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased bg-obsidian text-slate-100 selection:bg-cyan-400/30 selection:text-cyan-100">
        <div className="relative flex min-h-dvh flex-col nordic-grid-bg">
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
