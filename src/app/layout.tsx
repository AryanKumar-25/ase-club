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
import { site } from "@/data/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "ASE NMIT — Advanced Software Engineering Club", template: "%s | ASE NMIT" },
  description: `${site.subtitle} The Advanced Software Engineering Club at ${site.institution}, ${site.location}.`,
  keywords: ["ASE", "NMIT", "Advanced Software Engineering", "student tech club", "Bengaluru", "hackathon", "I-SOLVE"],
  icons: { icon: "/favicon.png" },
  openGraph: {
    title: "ASE NMIT — Advanced Software Engineering Club",
    description: site.subtitle,
    type: "website",
    images: ["/og.png"],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="sr-only z-[70] rounded-full bg-white px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          Skip to content
        </a>
        <ParticleField />
        <ScrollProgress />
        <Navbar />
        <main id="main">{children}</main>
        <Footer />
        <BackToTop />
      </body>
    </html>
  );
}
