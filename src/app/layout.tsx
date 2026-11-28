import type { Metadata, Viewport } from "next";
import "@fontsource-variable/unbounded";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ParticleField from "@/components/ParticleField";
import { ScrollProgress, BackToTop } from "@/components/Chrome";
import { getPublicContent } from "@/lib/db";

export const dynamic = "force-dynamic";

function safeUrl(raw: string): URL {
  try {
    return new URL(raw);
  } catch {
    return new URL("https://example.com");
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getPublicContent();
  return {
    metadataBase: safeUrl(site.url),
    title: { default: `${site.shortName} NMIT — ${site.name} Club`, template: `%s | ${site.shortName} NMIT` },
    description: `${site.subtitle} The ${site.name} Club at ${site.institution}, ${site.location}.`,
    keywords: [site.shortName, "NMIT", site.name, "student tech club", "Bengaluru", "hackathon", "I-SOLVE"],
    icons: { icon: "/favicon.png" },
    openGraph: {
      title: `${site.shortName} NMIT — ${site.name} Club`,
      description: site.subtitle,
      type: "website",
      images: ["/og.png"],
    },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = { themeColor: "#000000" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { site } = await getPublicContent();
  return (
    <html lang="en">
      <body>
        <a href="#main" className="sr-only z-[70] rounded-full bg-white px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          Skip to content
        </a>
        <ParticleField />
        <ScrollProgress />
        <Navbar iSolveUrl={site.iSolveUrl} />
        <main id="main">{children}</main>
        <Footer site={site} />
        <BackToTop />
      </body>
    </html>
  );
}
