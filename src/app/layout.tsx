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
import { MemoProvider } from "@/components/ui/FounderMemo";
import { ORGANIZATION_SCHEMA, metadata as siteMetadata, viewport as siteViewport } from "@/lib/seo";

export const viewport: Viewport = siteViewport;
export const metadata: Metadata = siteMetadata;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased bg-obsidian text-slate-100 selection:bg-cyan-400/30 selection:text-cyan-100">
        <script
          type="application/ld+json"
          // Structured data is static and authored above — no user input.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_SCHEMA) }}
        />
        <MemoProvider>
          <div className="relative flex min-h-dvh flex-col nordic-grid-bg">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </MemoProvider>
      </body>
    </html>
  );
}
