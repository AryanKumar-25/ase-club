"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import type { SiteSettings } from "@/data/types";
import { apiJson, btnDanger, btnPrimary, btnSecondary, inputCls } from "./AdminShared";

export default function SiteEditor({
  site,
  onSaved,
  notify,
}: {
  site: SiteSettings;
  onSaved: (next: SiteSettings) => void;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [form, setForm] = useState<SiteSettings>(site);
  const [saving, setSaving] = useState(false);
  const [newDeptCode, setNewDeptCode] = useState("");
  const [newDeptName, setNewDeptName] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await apiJson<SiteSettings>("/api/site/", {
        method: "PUT",
        body: JSON.stringify(form),
      });
      setForm(saved);
      onSaved(saved);
      notify("Site settings saved.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save site settings.", true);
    } finally {
      setSaving(false);
    }
  }

  function addDept() {
    const code = newDeptCode.trim().toUpperCase();
    const label = newDeptName.trim();
    if (!code || !label) return;
    setForm((f) => ({
      ...f,
      departmentNames: { ...f.departmentNames, [code]: label },
    }));
    setNewDeptCode("");
    setNewDeptName("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="glass rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b hairline pb-4">
          <div>
            <h2 className="font-display text-xl">Club Identity & Copy</h2>
            <p className="text-sm text-mist">Controls Home hero, About page, Footer, and SEO metadata.</p>
          </div>
          <button type="submit" disabled={saving} className={btnPrimary}>
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            Save site settings
          </button>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label>
            <span className="text-xs text-mist">Short name</span>
            <input className={inputCls} value={form.shortName} onChange={(e) => setForm({ ...form, shortName: e.target.value })} />
          </label>
          <label>
            <span className="text-xs text-mist">Full club name</span>
            <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label>
            <span className="text-xs text-mist">Institution</span>
            <input className={inputCls} value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} />
          </label>
          <label>
            <span className="text-xs text-mist">Location</span>
            <input className={inputCls} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </label>
          <label>
            <span className="text-xs text-mist">Hero headline</span>
            <input className={inputCls} value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} />
          </label>
          <label>
            <span className="text-xs text-mist">Tagline (optional)</span>
            <input className={inputCls} value={form.tagline ?? ""} onChange={(e) => setForm({ ...form, tagline: e.target.value || null })} />
          </label>
          <label className="sm:col-span-2">
            <span className="text-xs text-mist">Hero subtitle</span>
            <input className={inputCls} value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
          </label>
          <label className="sm:col-span-2">
            <span className="text-xs text-mist">Club introduction</span>
            <textarea rows={3} className={inputCls} value={form.introduction} onChange={(e) => setForm({ ...form, introduction: e.target.value })} />
          </label>
          <label>
            <span className="text-xs text-mist">Vision</span>
            <textarea rows={3} className={inputCls} value={form.vision} onChange={(e) => setForm({ ...form, vision: e.target.value })} />
          </label>
          <label>
            <span className="text-xs text-mist">Mission</span>
            <textarea rows={3} className={inputCls} value={form.mission} onChange={(e) => setForm({ ...form, mission: e.target.value })} />
          </label>
          <label className="sm:col-span-2">
            <span className="text-xs text-mist">Core committee note</span>
            <input className={inputCls} value={form.coreCommitteeNote} onChange={(e) => setForm({ ...form, coreCommitteeNote: e.target.value })} />
          </label>
        </div>
      </div>

      {/* Objectives */}
      <div className="glass rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-display text-lg">Club Objectives</h3>
          <button
            type="button"
            onClick={() => setForm({ ...form, objectives: [...form.objectives, ""] })}
            className={btnSecondary}
          >
            <Plus size={14} /> Add objective
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {form.objectives.map((obj, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                className="w-full rounded-xl border hairline bg-ink/80 px-3.5 py-2 text-sm text-paper focus:border-sun focus:outline-none"
                value={obj}
                onChange={(e) => {
                  const next = [...form.objectives];
                  next[idx] = e.target.value;
                  setForm({ ...form, objectives: next });
                }}
              />
              <button
                type="button"
                onClick={() => setForm({ ...form, objectives: form.objectives.filter((_, i) => i !== idx) })}
                className={btnDanger}
                aria-label="Remove objective"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* I-SOLVE External Link & Home CTA */}
      <div className="glass rounded-3xl p-6 sm:p-8">
        <h3 className="font-display text-lg text-sun">I-SOLVE Button &amp; External Website</h3>
        <p className="mt-1 text-sm text-mist">Controls the I-SOLVE button in the navbar and the main call-to-action section on the Home page.</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className="text-xs text-mist">I-SOLVE external website URL</span>
            <input
              type="url"
              className={inputCls}
              value={form.iSolveUrl ?? ""}
              placeholder="https://your-isolve-website.com (leave blank to link to /events/ until ready)"
              onChange={(e) => setForm({ ...form, iSolveUrl: e.target.value || null })}
            />
          </label>
          <label>
            <span className="text-xs text-mist">Button label</span>
            <input
              className={inputCls}
              value={form.iSolveCtaLabel}
              onChange={(e) => setForm({ ...form, iSolveCtaLabel: e.target.value })}
            />
          </label>
          <label>
            <span className="text-xs text-mist">Home CTA heading</span>
            <input
              className={inputCls}
              value={form.iSolveCtaTitle}
              onChange={(e) => setForm({ ...form, iSolveCtaTitle: e.target.value })}
            />
          </label>
          <label className="sm:col-span-2">
            <span className="text-xs text-mist">Home CTA description</span>
            <textarea
              rows={2}
              className={inputCls}
              value={form.iSolveCtaText}
              onChange={(e) => setForm({ ...form, iSolveCtaText: e.target.value })}
            />
          </label>
        </div>
      </div>

      {/* Contact & Social */}
      <div className="glass rounded-3xl p-6 sm:p-8">
        <h3 className="font-display text-lg">Contact &amp; Social</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label>
            <span className="text-xs text-mist">Club email</span>
            <input type="email" className={inputCls} value={form.email ?? ""} placeholder="club@nmit.ac.in" onChange={(e) => setForm({ ...form, email: e.target.value || null })} />
          </label>
          <label>
            <span className="text-xs text-mist">Contact person</span>
            <input className={inputCls} value={form.contactPerson ?? ""} onChange={(e) => setForm({ ...form, contactPerson: e.target.value || null })} />
          </label>
          <label>
            <span className="text-xs text-mist">Instagram URL</span>
            <input className={inputCls} value={form.social.instagram} onChange={(e) => setForm({ ...form, social: { ...form.social, instagram: e.target.value } })} />
          </label>
          <label>
            <span className="text-xs text-mist">LinkedIn URL</span>
            <input className={inputCls} value={form.social.linkedin} onChange={(e) => setForm({ ...form, social: { ...form.social, linkedin: e.target.value } })} />
          </label>
          <label className="sm:col-span-2">
            <span className="text-xs text-mist">Public website URL (SEO metadata)</span>
            <input className={inputCls} value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
          </label>
        </div>
      </div>

      {/* Departments */}
      <div className="glass rounded-3xl p-6 sm:p-8">
        <h3 className="font-display text-lg">Departments</h3>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {Object.entries(form.departmentNames).map(([code, label]) => (
            <div key={code} className="flex items-center gap-2 rounded-xl border hairline px-3 py-2 text-sm">
              <span className="font-mono text-xs text-sun">{code}</span>
              <span className="flex-1 truncate text-paper">{label}</span>
              <button
                type="button"
                onClick={() => {
                  const next = { ...form.departmentNames };
                  delete next[code];
                  setForm({ ...form, departmentNames: next });
                }}
                className="text-xs text-mist hover:text-red-300"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <input
            placeholder="Code (e.g. EEE)"
            value={newDeptCode}
            onChange={(e) => setNewDeptCode(e.target.value)}
            className="w-32 rounded-xl border hairline bg-ink/80 px-3 py-2 text-sm focus:border-sun focus:outline-none"
          />
          <input
            placeholder="Full department name"
            value={newDeptName}
            onChange={(e) => setNewDeptName(e.target.value)}
            className="min-w-[220px] flex-1 rounded-xl border hairline bg-ink/80 px-3 py-2 text-sm focus:border-sun focus:outline-none"
          />
          <button type="button" onClick={addDept} className={btnSecondary}>
            <Plus size={14} /> Add department
          </button>
        </div>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          Save all site settings
        </button>
      </div>
    </form>
  );
}
