import Link from "next/link";
import Image from "next/image";
import { Mail } from "lucide-react";
import { Instagram, Linkedin } from "./BrandIcons";
import { site as staticSite } from "@/data/site";
import { navLinks } from "@/data/nav";
import type { SiteSettings } from "@/data/types";

export default function Footer({ site = staticSite }: { site?: Pick<SiteSettings, "name" | "institution" | "location" | "social" | "email"> }) {
  return (
    <footer className="mt-32 border-t hairline bg-ink/60">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Image src="/ase-logo.png" alt="ASE logo" width={86} height={40} className="h-9 w-auto" />
          <p className="mt-5 text-mist">
            {site.name} Club, {site.institution}, {site.location}.
          </p>
        </div>
        <div>
          <h2 className="text-sm text-mist">Pages</h2>
          <ul className="mt-4 grid grid-cols-2 gap-y-2 text-[0.95rem]">
            {[...navLinks, { href: "/admin/", label: "Admin" }].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-paper/90 hover:text-sun">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm text-mist">Contact</h2>
          <ul className="mt-4 space-y-3 text-[0.95rem]">
            <li>
              <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 hover:text-sun">
                <Instagram size={17} /> @ase.nmit
              </a>
            </li>
            <li>
              <a href={site.social.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 hover:text-sun">
                <Linkedin size={17} /> ASE NMIT on LinkedIn
              </a>
            </li>
            <li className="inline-flex items-center gap-2.5 text-mist">
              <Mail size={17} />
              {site.email ? <a href={`mailto:${site.email}`} className="text-paper hover:text-sun">{site.email}</a> : "Club email to be added"}
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t hairline">
        <p className="mx-auto max-w-7xl px-5 py-6 text-sm text-mist sm:px-8">© {new Date().getFullYear()} ASE Club, NMIT.</p>
      </div>
    </footer>
  );
}
