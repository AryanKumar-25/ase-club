"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Loader2, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import type { Domain, Person, Role, RoleTitle } from "@/data/types";
import { roleLabel } from "@/data/team";
import { VALID_ROLES } from "@/lib/validation";
import { apiJson, btnDanger, btnPrimary, btnSecondary, ImageUploadField, inputCls } from "./AdminShared";

function emptyPerson(): Person {
  return {
    id: "",
    name: "",
    department: "CSE",
    year: 2,
    roles: [{ title: "Member", domain: "tech" }],
    designation: "",
    photo: "",
    bio: "",
    links: {},
  };
}

export default function TeamEditor({
  people,
  domains,
  departments,
  onChange,
  notify,
}: {
  people: Person[];
  domains: Domain[];
  departments: Record<string, string>;
  onChange: (next: Person[]) => void;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [domainFilter, setDomainFilter] = useState("all");
  const [editing, setEditing] = useState<Person | null>(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return people.filter((p) => {
      const nameOk = !q || p.name.toLowerCase().includes(q) || (p.department ?? "").toLowerCase().includes(q);
      const domOk = domainFilter === "all" || p.roles.some((r) => r.domain === domainFilter);
      return nameOk && domOk;
    });
  }, [people, query, domainFilter]);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const saved = await apiJson<Person>("/api/people/", {
        method: editing.id ? "PUT" : "POST",
        body: JSON.stringify(editing),
      });
      const exists = people.some((p) => p.id === saved.id);
      onChange(exists ? people.map((p) => (p.id === saved.id ? saved : p)) : [...people, saved]);
      setEditing(null);
      notify(`Saved ${saved.name}.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save member.", true);
    } finally {
      setSaving(false);
    }
  }

  async function remove(p: Person) {
    if (!confirm(`Remove ${p.name} from the team?`)) return;
    try {
      await apiJson(`/api/people/?id=${encodeURIComponent(p.id)}`, { method: "DELETE" });
      onChange(people.filter((item) => item.id !== p.id));
      notify(`Removed ${p.name}.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to delete member.", true);
    }
  }

  function updateRole(idx: number, patch: Partial<Role>) {
    if (!editing) return;
    const roles = editing.roles.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    setEditing({ ...editing, roles });
  }

  return (
    <div className="space-y-6">
      <div className="glass flex flex-col gap-3 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search size={15} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-mist" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search members..."
              className="w-full rounded-full border hairline bg-ink/80 py-2 pr-4 pl-9 text-sm focus:border-sun focus:outline-none"
            />
          </div>
          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            className="rounded-full border hairline bg-ink/80 px-4 py-2 text-sm focus:border-sun focus:outline-none"
          >
            <option value="all">All domains ({people.length})</option>
            {domains.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <button type="button" onClick={() => setEditing(emptyPerson())} className={btnPrimary}>
          <Plus size={15} /> Add member
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((p) => (
          <div key={p.id} className="glass flex items-center justify-between gap-4 rounded-2xl p-4">
            <div className="flex min-w-0 items-center gap-3.5">
              {p.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.photo} alt={p.name} className="size-12 shrink-0 rounded-xl object-cover" />
              ) : (
                <div className="grid size-12 shrink-0 place-items-center rounded-xl border hairline bg-panel-2 font-display text-xs text-sun">
                  {p.name
                    .split(" ")
                    .map((x) => x[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate font-medium text-white">{p.name}</p>
                <p className="truncate text-xs text-sun">{roleLabel(p, domains)}</p>
                <p className="truncate text-xs text-mist">
                  {p.department || "No dept"}
                  {p.year ? ` • Year ${p.year}` : ""}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button type="button" onClick={() => setEditing({ ...p, links: { ...(p.links || {}) } })} className={btnSecondary}>
                <Pencil size={13} /> Edit
              </button>
              <button type="button" onClick={() => remove(p)} className={btnDanger} aria-label={`Delete ${p.name}`}>
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-black/80 p-4 backdrop-blur-sm" onClick={() => setEditing(null)}>
          <form
            onSubmit={save}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-sun/25 bg-panel p-6 sm:p-8"
          >
            <div className="flex items-center justify-between border-b hairline pb-4">
              <h3 className="font-display text-xl">{editing.id ? `Edit ${editing.name}` : "Add team member"}</h3>
              <button type="button" onClick={() => setEditing(null)} className="rounded-full border hairline p-2 text-mist hover:text-white">
                <X size={16} />
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="text-xs text-mist">Full name</span>
                <input required className={inputCls} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </label>

              <label>
                <span className="text-xs text-mist">Department</span>
                <select
                  className={inputCls}
                  value={editing.department ?? ""}
                  onChange={(e) => setEditing({ ...editing, department: e.target.value || null })}
                >
                  <option value="">Not specified</option>
                  {Object.keys(departments).map((code) => (
                    <option key={code} value={code}>
                      {code} — {departments[code]}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="text-xs text-mist">Year</span>
                <select
                  className={inputCls}
                  value={editing.year ?? ""}
                  onChange={(e) => setEditing({ ...editing, year: e.target.value ? Number(e.target.value) : null })}
                >
                  <option value="">Not applicable / Faculty</option>
                  {[1, 2, 3, 4, 5].map((y) => (
                    <option key={y} value={y}>
                      Year {y}
                    </option>
                  ))}
                </select>
              </label>

              <label className="sm:col-span-2">
                <span className="text-xs text-mist">Faculty designation (optional)</span>
                <input
                  className={inputCls}
                  placeholder="e.g. Assistant Professor, Information Science Engineering"
                  value={editing.designation ?? ""}
                  onChange={(e) => setEditing({ ...editing, designation: e.target.value })}
                />
              </label>

              <div className="sm:col-span-2">
                <ImageUploadField
                  label="Profile photo"
                  value={editing.photo ?? ""}
                  folder="team"
                  onChange={(url) => setEditing({ ...editing, photo: url })}
                />
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-mist">Roles</span>
                  <button
                    type="button"
                    onClick={() => setEditing({ ...editing, roles: [...editing.roles, { title: "Member", domain: domains[0]?.slug ?? "tech" }] })}
                    className="text-xs text-sun hover:underline"
                  >
                    + Add role
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  {editing.roles.map((r, idx) => (
                    <div key={idx} className="flex flex-wrap gap-2">
                      <select
                        className="flex-1 rounded-xl border hairline bg-ink/80 px-3 py-2 text-sm focus:border-sun focus:outline-none"
                        value={r.title}
                        onChange={(e) => updateRole(idx, { title: e.target.value as RoleTitle })}
                      >
                        {VALID_ROLES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                      <select
                        className="flex-1 rounded-xl border hairline bg-ink/80 px-3 py-2 text-sm focus:border-sun focus:outline-none"
                        value={r.domain ?? ""}
                        onChange={(e) => updateRole(idx, { domain: e.target.value || undefined })}
                      >
                        <option value="">No domain (Club-wide)</option>
                        {domains.map((d) => (
                          <option key={d.slug} value={d.slug}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                      {editing.roles.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setEditing({ ...editing, roles: editing.roles.filter((_, i) => i !== idx) })}
                          className={btnDanger}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <label className="sm:col-span-2">
                <span className="text-xs text-mist">Bio (optional)</span>
                <textarea rows={3} className={inputCls} value={editing.bio ?? ""} onChange={(e) => setEditing({ ...editing, bio: e.target.value })} />
              </label>

              <label>
                <span className="text-xs text-mist">LinkedIn URL</span>
                <input
                  className={inputCls}
                  value={editing.links?.linkedin ?? ""}
                  onChange={(e) => setEditing({ ...editing, links: { ...(editing.links || {}), linkedin: e.target.value } })}
                />
              </label>
              <label>
                <span className="text-xs text-mist">GitHub URL</span>
                <input
                  className={inputCls}
                  value={editing.links?.github ?? ""}
                  onChange={(e) => setEditing({ ...editing, links: { ...(editing.links || {}), github: e.target.value } })}
                />
              </label>
              <label>
                <span className="text-xs text-mist">Instagram URL</span>
                <input
                  className={inputCls}
                  value={editing.links?.instagram ?? ""}
                  onChange={(e) => setEditing({ ...editing, links: { ...(editing.links || {}), instagram: e.target.value } })}
                />
              </label>
              <label>
                <span className="text-xs text-mist">Website / Email</span>
                <input
                  className={inputCls}
                  placeholder="https://... or email"
                  value={editing.links?.website ?? editing.links?.email ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.includes("@") && !val.startsWith("http")) {
                      setEditing({ ...editing, links: { ...(editing.links || {}), email: val, website: undefined } });
                    } else {
                      setEditing({ ...editing, links: { ...(editing.links || {}), website: val, email: undefined } });
                    }
                  }}
                />
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t hairline pt-4">
              <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={btnPrimary}>
                {saving && <Loader2 size={15} className="animate-spin" />}
                Save member
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
