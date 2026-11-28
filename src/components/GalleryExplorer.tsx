"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ImagePlus, X } from "lucide-react";
import { albums as staticAlbums, staticPhotos } from "@/data/gallery";
import type { GalleryPhoto } from "@/data/types";

function Lightbox({ photos, index, onClose, onMove }: { photos: GalleryPhoto[]; index: number | null; onClose: () => void; onMove: (i: number) => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (index === null) return;
    const prev = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onMove((index + 1) % photos.length);
      if (e.key === "ArrowLeft") onMove((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [index, photos.length, onClose, onMove]);

  const p = index === null ? null : photos[index];
  return (
    <AnimatePresence>
      {p && index !== null && (
        <motion.div
          className="fixed inset-0 z-[80] flex flex-col bg-black/92 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={p.caption || "Photo"}
          onClick={onClose}
        >
          <div className="flex items-center justify-between px-5 py-4 text-sm text-mist">
            <span>
              {index + 1} of {photos.length}
            </span>
            <button ref={closeRef} onClick={onClose} className="grid size-10 place-items-center rounded-full border hairline text-paper hover:text-sun" aria-label="Close photo">
              <X size={18} />
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20" onClick={(e) => e.stopPropagation()}>
            <motion.img
              key={p.id}
              src={p.src}
              alt={p.caption || `Photo from ${p.album}`}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-h-full max-w-full rounded-lg object-contain shadow-[0_0_80px_-20px_rgb(255_200_0/0.35)]"
            />
            {photos.length > 1 && (
              <>
                <button onClick={() => onMove((index - 1 + photos.length) % photos.length)} className="absolute left-2 grid size-12 place-items-center rounded-full border hairline bg-black/60 hover:text-sun sm:left-5" aria-label="Previous photo">
                  <ChevronLeft size={22} />
                </button>
                <button onClick={() => onMove((index + 1) % photos.length)} className="absolute right-2 grid size-12 place-items-center rounded-full border hairline bg-black/60 hover:text-sun sm:right-5" aria-label="Next photo">
                  <ChevronRight size={22} />
                </button>
              </>
            )}
          </div>
          <div className="px-5 py-5 text-center" onClick={(e) => e.stopPropagation()}>
            {p.caption && <p className="text-paper">{p.caption}</p>}
            <p className="mt-1 text-sm text-mist">
              {p.album}
              {p.credit ? `, shared by ${p.credit}` : ""}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function GalleryExplorer({
  initialAlbums = staticAlbums,
  initialPhotos = staticPhotos,
}: {
  initialAlbums?: string[];
  initialPhotos?: GalleryPhoto[];
}) {
  const [album, setAlbum] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const all = initialPhotos;
  const present = useMemo(() => {
    const known = initialAlbums.filter((a) => all.some((p) => p.album === a));
    const extras = Array.from(new Set(all.map((p) => p.album).filter((a) => !known.includes(a))));
    return [...known, ...extras];
  }, [all, initialAlbums]);
  const list = album === "All" ? all : all.filter((p) => p.album === album);
  const close = useCallback(() => setOpen(null), []);

  return (
    <section aria-label="Photos">
      {present.length > 0 && (
        <div className="no-scrollbar -mx-1 mb-6 flex gap-1.5 overflow-x-auto px-1" role="group" aria-label="Filter by album">
          {["All", ...present].map((a) => (
            <button
              key={a}
              onClick={() => setAlbum(a)}
              aria-pressed={album === a}
              className={`relative shrink-0 rounded-full px-3.5 py-2 text-sm ${album === a ? "text-ink" : "text-mist hover:text-white"}`}
            >
              {album === a && <motion.span layoutId="album-pill" className="absolute inset-0 -z-10 rounded-full bg-sun" />}
              {a}
            </button>
          ))}
        </div>
      )}

      {list.length === 0 ? (
        <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 px-6 py-16 text-center">
          <ImagePlus className="text-sun" size={36} strokeWidth={1.4} />
          <p className="font-display mt-5 text-xl">Photos coming soon</p>
          <p className="mt-2 max-w-sm text-mist">Photos from ASE events will appear here.</p>
        </div>
      ) : (
        <ul className="columns-2 gap-3 md:columns-3 lg:columns-4">
          {list.map((p, i) => (
            <li key={p.id} className="mb-3 break-inside-avoid">
              <button
                onClick={() => setOpen(i)}
                className="group relative block w-full overflow-hidden rounded-xl border border-white/10 transition hover:border-sun/70 hover:shadow-[0_0_30px_-8px_rgb(255_200_0/0.5)]"
                aria-label={`Open photo${p.caption ? `: ${p.caption}` : ""}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt={p.caption || `Photo from ${p.album}`} loading="lazy" className="block w-full transition duration-500 group-hover:scale-[1.03]" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-3 pt-8 pb-2.5 text-left text-sm opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {p.caption && <span className="block text-paper">{p.caption}</span>}
                  <span className="block text-mist">{p.album}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Lightbox photos={list} index={open} onClose={close} onMove={setOpen} />
    </section>
  );
}
