"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import type { GalleryPhoto } from "@/data/types";
import { apiJson, btnDanger, btnPrimary, btnSecondary, ImageUploadField, inputCls } from "./AdminShared";

export default function GalleryEditor({
  albums,
  photos,
  onAlbumsChange,
  onPhotosChange,
  notify,
}: {
  albums: string[];
  photos: GalleryPhoto[];
  onAlbumsChange: (next: string[]) => void;
  onPhotosChange: (next: GalleryPhoto[]) => void;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [newAlbum, setNewAlbum] = useState("");
  const [src, setSrc] = useState("");
  const [album, setAlbum] = useState(albums[0] || "Other");
  const [caption, setCaption] = useState("");
  const [credit, setCredit] = useState("");
  const [saving, setSaving] = useState(false);

  async function addAlbum(e: FormEvent) {
    e.preventDefault();
    const name = newAlbum.trim();
    if (!name) return;
    try {
      const data = await apiJson<{ albums: string[] }>("/api/gallery/", {
        method: "POST",
        body: JSON.stringify({ kind: "album", name }),
      });
      onAlbumsChange(data.albums);
      setAlbum(name);
      setNewAlbum("");
      notify(`Added album "${name}".`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to add album.", true);
    }
  }

  async function removeAlbum(name: string) {
    if (!confirm(`Delete album "${name}"? Existing photos stay under their current album label.`)) return;
    try {
      const data = await apiJson<{ albums: string[] }>(`/api/gallery/?kind=album&name=${encodeURIComponent(name)}`, {
        method: "DELETE",
      });
      onAlbumsChange(data.albums);
      notify(`Removed album "${name}".`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to delete album.", true);
    }
  }

  async function addPhoto(e: FormEvent) {
    e.preventDefault();
    if (!src.trim()) {
      notify("Upload an image or paste an image URL first.", true);
      return;
    }
    setSaving(true);
    try {
      const saved = await apiJson<GalleryPhoto>("/api/gallery/", {
        method: "POST",
        body: JSON.stringify({ kind: "photo", src, album, caption, credit }),
      });
      onPhotosChange([saved, ...photos]);
      setSrc("");
      setCaption("");
      setCredit("");
      notify("Photo added to gallery.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to add photo.", true);
    } finally {
      setSaving(false);
    }
  }

  async function removePhoto(id: string) {
    if (!confirm("Remove this photo from the gallery?")) return;
    try {
      await apiJson(`/api/gallery/?kind=photo&id=${encodeURIComponent(id)}`, { method: "DELETE" });
      onPhotosChange(photos.filter((p) => p.id !== id));
      notify("Photo removed.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to delete photo.", true);
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <form onSubmit={addPhoto} className="glass rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-xl">Add Photo</h2>
          <ImageUploadField label="Photo image" value={src} folder="gallery" onChange={setSrc} />
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className="text-xs text-mist">Album</span>
              <select className={inputCls} value={album} onChange={(e) => setAlbum(e.target.value)}>
                {albums.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="text-xs text-mist">Credit (optional)</span>
              <input className={inputCls} value={credit} onChange={(e) => setCredit(e.target.value)} placeholder="Photographer name" />
            </label>
          </div>
          <label className="block">
            <span className="text-xs text-mist">Caption (optional)</span>
            <input className={inputCls} value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Opening ceremony, demo pitch..." />
          </label>
          <button type="submit" disabled={saving} className={btnPrimary}>
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
            Add to gallery
          </button>
        </form>

        <div className="glass rounded-3xl p-6">
          <h3 className="font-display text-xl">Albums</h3>
          <form onSubmit={addAlbum} className="mt-4 flex gap-2">
            <input
              value={newAlbum}
              onChange={(e) => setNewAlbum(e.target.value)}
              placeholder="New album name..."
              className="flex-1 rounded-xl border hairline bg-ink/80 px-3.5 py-2 text-sm focus:border-sun focus:outline-none"
            />
            <button type="submit" className={btnSecondary}>
              <Plus size={14} /> Add
            </button>
          </form>
          <ul className="mt-4 space-y-2">
            {albums.map((a) => (
              <li key={a} className="flex items-center justify-between rounded-xl border hairline px-3.5 py-2 text-sm">
                <span>
                  {a} <span className="text-xs text-mist">({photos.filter((p) => p.album === a).length})</span>
                </span>
                <button type="button" onClick={() => removeAlbum(a)} className="text-xs text-mist hover:text-red-300">
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="glass rounded-3xl p-6">
        <h3 className="font-display text-xl">Gallery Photos ({photos.length})</h3>
        {photos.length === 0 ? (
          <p className="mt-4 text-sm text-mist">No photos uploaded yet. Use the form above to add your first photo.</p>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((p) => (
              <div key={p.id} className="overflow-hidden rounded-2xl border hairline bg-ink/60">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt={p.caption || p.album} className="aspect-[16/10] w-full object-cover" />
                <div className="flex items-start justify-between gap-3 p-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{p.caption || "Untitled photo"}</p>
                    <p className="truncate text-xs text-mist">
                      {p.album}
                      {p.credit ? ` • ${p.credit}` : ""}
                    </p>
                  </div>
                  <button type="button" onClick={() => removePhoto(p.id)} className={btnDanger} aria-label="Delete photo">
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
