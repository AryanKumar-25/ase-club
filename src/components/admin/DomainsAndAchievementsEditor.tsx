"use client";

import { useState, type FormEvent } from "react";
import { Award, Layers, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import type { Achievement, Domain } from "@/data/types";
import { apiJson, btnDanger, btnPrimary, btnSecondary, ImageUploadField, inputCls } from "./AdminShared";

export function DomainsEditor({
  domains,
  onChange,
  notify,
}: {
  domains: Domain[];
  onChange: (next: Domain[]) => void;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [editing, setEditing] = useState<Domain | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const saved = await apiJson<Domain>("/api/domains/", {
        method: "PUT",
        body: JSON.stringify(editing),
      });
      const exists = domains.some((d) => d.slug === saved.slug);
      onChange(exists ? domains.map((d) => (d.slug === saved.slug ? saved : d)) : [...domains, saved]);
      setEditing(null);
      notify(`Saved domain "${saved.name}".`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save domain.", true);
    } finally {
      setSaving(false);
    }
  }

  async function remove(d: Domain) {
    if (!confirm(`Delete domain "${d.name}"?`)) return;
    try {
      await apiJson(`/api/domains/?slug=${encodeURIComponent(d.slug)}`, { method: "DELETE" });
      onChange(domains.filter((item) => item.slug !== d.slug));
      notify(`Removed domain "${d.name}".`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to delete domain.", true);
    }
  }

  return (
    <div className="glass rounded-3xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b hairline pb-4">
        <div className="flex items-center gap-2.5">
          <Layers className="text-sun" size={20} />
          <div>
            <h2 className="font-display text-xl">Club Domains</h2>
            <p className="text-sm text-mist">Used across Team filters, Domain Leads, and Join form options.</p>
          </div>
        </div>
        <button type="button" onClick={() => setEditing({ slug: "", name: "", focus: "", description: "" })} className={btnPrimary}>
          <Plus size={15} /> Add domain
        </button>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {domains.map((d) => (
          <div key={d.slug} className="rounded-2xl border hairline bg-ink/50 p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg">{d.name}</h3>
              <span className="font-mono text-xs text-mist">{d.slug}</span>
            </div>
            <p className="mt-1 text-sm text-sun">{d.focus}</p>
            <p className="mt-2 text-sm text-mist">{d.description}</p>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setEditing({ ...d })} className={btnSecondary}>
                <Pencil size={13} /> Edit
              </button>
              <button type="button" onClick={() => remove(d)} className={btnDanger}>
                <Trash2 size={13} /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-black/80 p-4 backdrop-blur-sm" onClick={() => setEditing(null)}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-3xl border border-sun/25 bg-panel p-6">
            <div className="flex items-center justify-between border-b hairline pb-4">
              <h3 className="font-display text-lg">{editing.slug ? `Edit ${editing.name}` : "Add domain"}</h3>
              <button type="button" onClick={() => setEditing(null)} className="rounded-full border hairline p-2 text-mist hover:text-white">
                <X size={16} />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <label className="block">
                <span className="text-xs text-mist">Name</span>
                <input required className={inputCls} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </label>
              <label className="block">
                <span className="text-xs text-mist">Slug (URL/ID, e.g. tech)</span>
                <input
                  className={inputCls}
                  value={editing.slug}
                  placeholder="auto-generated from name if blank"
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-xs text-mist">Short focus line</span>
                <input required className={inputCls} value={editing.focus} onChange={(e) => setEditing({ ...editing, focus: e.target.value })} />
              </label>
              <label className="block">
                <span className="text-xs text-mist">Full description</span>
                <textarea required rows={3} className={inputCls} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={btnPrimary}>
                {saving && <Loader2 size={15} className="animate-spin" />}
                Save domain
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function AchievementsEditor({
  achievements,
  onChange,
  notify,
}: {
  achievements: Achievement[];
  onChange: (next: Achievement[]) => void;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [editing, setEditing] = useState<Achievement | null>(null);
  const [membersText, setMembersText] = useState("");
  const [saving, setSaving] = useState(false);

  function open(a: Achievement) {
    setEditing({ ...a });
    setMembersText((a.members || []).join(", "));
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const payload: Achievement = {
        ...editing,
        members: membersText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const saved = await apiJson<Achievement>("/api/achievements/", {
        method: editing.id ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      const exists = achievements.some((a) => a.id === saved.id);
      onChange(exists ? achievements.map((a) => (a.id === saved.id ? saved : a)) : [saved, ...achievements]);
      setEditing(null);
      notify(`Saved achievement "${saved.title}".`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save achievement.", true);
    } finally {
      setSaving(false);
    }
  }

  async function remove(a: Achievement) {
    if (!confirm(`Delete achievement "${a.title}"?`)) return;
    try {
      await apiJson(`/api/achievements/?id=${encodeURIComponent(a.id)}`, { method: "DELETE" });
      onChange(achievements.filter((item) => item.id !== a.id));
      notify("Achievement removed.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to delete achievement.", true);
    }
  }

  return (
    <div className="glass rounded-3xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b hairline pb-4">
        <div className="flex items-center gap-2.5">
          <Award className="text-sun" size={20} />
          <div>
            <h2 className="font-display text-xl">Achievements</h2>
            <p className="text-sm text-mist">Shown in the Achievements section on the About page.</p>
          </div>
        </div>
        <button type="button" onClick={() => open({ id: "", title: "", description: "", category: "Club Milestone", date: "" })} className={btnPrimary}>
          <Plus size={15} /> Add achievement
        </button>
      </div>

      {achievements.length === 0 ? (
        <p className="mt-5 text-sm text-mist">No achievements added yet.</p>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {achievements.map((a) => (
            <div key={a.id} className="rounded-2xl border hairline bg-ink/50 p-5">
              <div className="flex items-center justify-between text-xs text-mist">
                <span className="text-sun">{a.category || "Achievement"}</span>
                <span>{a.date}</span>
              </div>
              <h3 className="font-display mt-2 text-lg">{a.title}</h3>
              <p className="mt-1 text-sm text-mist">{a.description}</p>
              <div className="mt-4 flex gap-2">
                <button type="button" onClick={() => open(a)} className={btnSecondary}>
                  <Pencil size={13} /> Edit
                </button>
                <button type="button" onClick={() => remove(a)} className={btnDanger}>
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-black/80 p-4 backdrop-blur-sm" onClick={() => setEditing(null)}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-sun/25 bg-panel p-6">
            <div className="flex items-center justify-between border-b hairline pb-4">
              <h3 className="font-display text-lg">{editing.id ? "Edit achievement" : "Add achievement"}</h3>
              <button type="button" onClick={() => setEditing(null)} className="rounded-full border hairline p-2 text-mist hover:text-white">
                <X size={16} />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <label className="block">
                <span className="text-xs text-mist">Title</span>
                <input required className={inputCls} value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label>
                  <span className="text-xs text-mist">Category</span>
                  <input className={inputCls} value={editing.category ?? ""} onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
                </label>
                <label>
                  <span className="text-xs text-mist">Date (e.g. Nov 2026)</span>
                  <input className={inputCls} value={editing.date ?? ""} onChange={(e) => setEditing({ ...editing, date: e.target.value })} />
                </label>
              </div>
              <label className="block">
                <span className="text-xs text-mist">Description</span>
                <textarea required rows={3} className={inputCls} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </label>
              <label className="block">
                <span className="text-xs text-mist">Members (comma separated, optional)</span>
                <input className={inputCls} value={membersText} onChange={(e) => setMembersText(e.target.value)} />
              </label>
              <label className="block">
                <span className="text-xs text-mist">External link (optional)</span>
                <input className={inputCls} value={editing.link ?? ""} onChange={(e) => setEditing({ ...editing, link: e.target.value })} />
              </label>
              <ImageUploadField label="Image (optional)" value={editing.image ?? ""} folder="achievements" onChange={(url) => setEditing({ ...editing, image: url })} />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={btnPrimary}>
                {saving && <Loader2 size={15} className="animate-spin" />}
                Save achievement
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
