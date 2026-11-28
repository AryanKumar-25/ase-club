"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Loader2, Upload } from "lucide-react";

export const inputCls =
  "mt-1.5 w-full rounded-xl border hairline bg-ink/80 px-3.5 py-2.5 text-sm text-paper placeholder:text-mist/60 focus:border-sun focus:outline-none";

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-ink transition hover:bg-sun disabled:opacity-50";

export const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-full border hairline px-4 py-2 text-sm text-paper transition hover:border-sun hover:text-sun disabled:opacity-50";

export const btnDanger =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-red-400/35 bg-red-400/10 px-3.5 py-1.5 text-xs text-red-200 transition hover:bg-red-400/20 disabled:opacity-50";

export async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  folder = "general",
  placeholder = "https://... or upload an image",
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  placeholder?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr("");
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder);
      const res = await fetch("/api/media/", { method: "POST", body: form });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
      onChange(data.url);
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <span className="text-xs text-mist">{label}</span>
      <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border hairline bg-ink/80 px-3.5 py-2.5 text-sm text-paper placeholder:text-mist/60 focus:border-sun focus:outline-none"
        />
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="hidden" onChange={onFile} />
        <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className={`${btnSecondary} shrink-0 rounded-xl`}>
          {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
          {uploading ? "Uploading" : "Upload"}
        </button>
      </div>
      {err && <p className="mt-1 text-xs text-red-300">{err}</p>}
      {value && (
        <div className="mt-2 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Preview" className="h-12 w-16 rounded-lg border hairline object-cover" />
          <button type="button" onClick={() => onChange("")} className="text-xs text-mist hover:text-red-300">
            Clear image
          </button>
        </div>
      )}
    </div>
  );
}
