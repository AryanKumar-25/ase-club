"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Menu, X } from "lucide-react";
import { navLinks } from "@/data/nav";


function isActive(path: string, href: string) {
  const p = path.endsWith("/") ? path : path + "/";
  return href === "/" ? p === "/" : p.startsWith(href);
}

export default function Navbar({ iSolveUrl = null }: { iSolveUrl?: string | null }) {
  const pathname = usePathname() || "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const indicator = hover ?? navLinks.find((l) => isActive(pathname, l.href))?.href ?? null;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled || open ? "border-b hairline bg-ink/70 backdrop-blur-xl" : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8" aria-label="Main">
        <Link href="/" className="flex items-center gap-3" aria-label="ASE home">
          <Image src="/ase-logo.png" alt="" width={56} height={26} priority className="h-6 w-auto" />
          <span className="hidden text-sm leading-tight text-mist sm:block">
            Advanced Software
            <br />
            Engineering, NMIT
          </span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex" onMouseLeave={() => setHover(null)}>
          {navLinks.map((l) => {
            const active = isActive(pathname, l.href);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onMouseEnter={() => setHover(l.href)}
                  onFocus={() => setHover(l.href)}
                  aria-current={active ? "page" : undefined}
                  className={`relative block px-3.5 py-2 text-[0.95rem] transition-colors ${active ? "text-white" : "text-mist hover:text-white"}`}
                >
                  {indicator === l.href && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-white/[0.07]"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  {l.label}
                  {active && <span className="absolute inset-x-3.5 -bottom-[3px] h-px bg-gradient-to-r from-gold via-sun to-ochre" />}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          {iSolveUrl ? (
            <a
              href={iSolveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full bg-white px-4.5 py-2 text-[0.95rem] font-medium text-ink transition hover:bg-sun sm:inline-flex"
            >
              I-SOLVE <ExternalLink size={14} />
            </a>
          ) : (
            <Link
              href="/events/"
              className="hidden rounded-full bg-white px-4.5 py-2 text-[0.95rem] font-medium text-ink transition hover:bg-sun sm:inline-block"
            >
              I-SOLVE
            </Link>
          )}
          <button
            className="grid size-10 place-items-center rounded-full border hairline lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "calc(100dvh - 4.5rem)" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden lg:hidden"
          >
            <ul className="flex flex-col gap-1 px-5 pt-6 sm:px-8">
              {navLinks.map((l, i) => (
                <motion.li key={l.href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <Link
                    href={l.href}
                    className={`font-display block border-b hairline py-4 text-2xl ${isActive(pathname, l.href) ? "text-white" : "text-mist"}`}
                  >
                    {l.label}
                  </Link>
                </motion.li>
              ))}
              <motion.li initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * navLinks.length }}>
                {iSolveUrl ? (
                  <a
                    href={iSolveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-display flex items-center gap-2 border-b hairline py-4 text-2xl text-sun"
                  >
                    I-SOLVE <ExternalLink size={18} />
                  </a>
                ) : (
                  <Link href="/events/" className="font-display block border-b hairline py-4 text-2xl text-sun">
                    I-SOLVE
                  </Link>
                )}
              </motion.li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
