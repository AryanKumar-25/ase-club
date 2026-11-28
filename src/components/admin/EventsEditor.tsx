"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Pencil, Plus, Trash2, Trophy, X } from "lucide-react";
import type { ClubEvent, EventWinner } from "@/data/types";
import { VALID_EVENT_TYPES } from "@/lib/validation";
import { apiJson, btnDanger, btnPrimary, btnSecondary, ImageUploadField, inputCls } from "./AdminShared";

function emptyEvent(): ClubEvent {
  return {
    id: "",
    title: "",
    type: "Workshop",
    date: "",
    endDate: "",
    venue: "",
    description: "",
    keyActivities: [],
    outcome: "",
    organisers: "",
    participants: "",
    registrationUrl: "",
    reportUrl: "",
    photosUrl: "",
    image: "",
    placeholder: false,
  };
}

function emptyWinner(defaultEventId: string): EventWinner {
  return {
    id: "",
    eventId: defaultEventId,
    position: "1st Place",
    team: "",
    members: [],
    project: "",
  };
}

export default function EventsEditor({
  events,
  winners,
  onEventsChange,
  onWinnersChange,
  notify,
}: {
  events: ClubEvent[];
  winners: EventWinner[];
  onEventsChange: (next: ClubEvent[]) => void;
  onWinnersChange: (next: EventWinner[]) => void;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [editing, setEditing] = useState<ClubEvent | null>(null);
  const [activitiesText, setActivitiesText] = useState("");
  const [saving, setSaving] = useState(false);

  const [editingWinner, setEditingWinner] = useState<EventWinner | null>(null);
  const [winnerMembersText, setWinnerMembersText] = useState("");

  function openEvent(e: ClubEvent) {
    setEditing({ ...e });
    setActivitiesText((e.keyActivities || []).join("\n"));
  }

  async function saveEvent(ev: FormEvent) {
    ev.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const payload: ClubEvent = {
        ...editing,
        keyActivities: activitiesText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const saved = await apiJson<ClubEvent>("/api/events/", {
        method: editing.id ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      const exists = events.some((item) => item.id === saved.id);
      onEventsChange(exists ? events.map((item) => (item.id === saved.id ? saved : item)) : [...events, saved]);
      setEditing(null);
      notify(`Saved event "${saved.title}".`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save event.", true);
    } finally {
      setSaving(false);
    }
  }

  async function removeEvent(item: ClubEvent) {
    if (!confirm(`Delete event "${item.title}"?`)) return;
    try {
      await apiJson(`/api/events/?id=${encodeURIComponent(item.id)}`, { method: "DELETE" });
      onEventsChange(events.filter((e) => e.id !== item.id));
      onWinnersChange(winners.filter((w) => w.eventId !== item.id));
      notify(`Deleted "${item.title}".`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to delete event.", true);
    }
  }

  function openWinner(w: EventWinner) {
    setEditingWinner({ ...w });
    setWinnerMembersText(w.members.join(", "));
  }

  async function saveWinner(ev: FormEvent) {
    ev.preventDefault();
    if (!editingWinner) return;
    setSaving(true);
    try {
      const payload: EventWinner = {
        ...editingWinner,
        members: winnerMembersText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const saved = await apiJson<EventWinner>("/api/winners/", {
        method: editingWinner.id ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      const exists = winners.some((w) => w.id === saved.id);
      onWinnersChange(exists ? winners.map((w) => (w.id === saved.id ? saved : w)) : [...winners, saved]);
      setEditingWinner(null);
      notify(`Saved winner "${saved.team}".`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save winner.", true);
    } finally {
      setSaving(false);
    }
  }

  async function removeWinner(w: EventWinner) {
    if (!confirm(`Delete winner "${w.team}"?`)) return;
    try {
      await apiJson(`/api/winners/?id=${encodeURIComponent(w.id)}`, { method: "DELETE" });
      onWinnersChange(winners.filter((item) => item.id !== w.id));
      notify("Removed winner.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to delete winner.", true);
    }
  }

  return (
    <div className="space-y-8">
      <div className="glass rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b hairline pb-4">
          <div>
            <h2 className="font-display text-xl">Events & Hackathons</h2>
            <p className="text-sm text-mist">Upcoming, past, and TBC events appear automatically on the Home & Events pages.</p>
          </div>
          <button type="button" onClick={() => openEvent(emptyEvent())} className={btnPrimary}>
            <Plus size={15} /> Add event
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {events.map((e) => (
            <div key={e.id} className="flex flex-col justify-between rounded-2xl border hairline bg-ink/50 p-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-paper">{e.type}</span>
                  {e.placeholder && <span className="rounded-full border border-amber-300/40 px-2.5 py-0.5 text-amber-200">Placeholder</span>}
                  <span className="text-mist">{e.date || "Date TBC"}</span>
                </div>
                <h3 className="font-display mt-3 text-lg">{e.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-mist">{e.description}</p>
              </div>
              <div className="mt-4 flex items-center gap-2 pt-2">
                <button type="button" onClick={() => openEvent(e)} className={btnSecondary}>
                  <Pencil size={13} /> Edit
                </button>
                <button type="button" onClick={() => removeEvent(e)} className={btnDanger}>
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Winners */}
      <div className="glass rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b hairline pb-4">
          <div className="flex items-center gap-2.5">
            <Trophy className="text-sun" size={20} />
            <div>
              <h3 className="font-display text-lg">Event & I-SOLVE Winners</h3>
              <p className="text-sm text-mist">Displayed in the Winners section on the Events page.</p>
            </div>
          </div>
          <button type="button" onClick={() => openWinner(emptyWinner(events[0]?.id || "i-solve"))} className={btnSecondary}>
            <Plus size={14} /> Add winner
          </button>
        </div>
        {winners.length === 0 ? (
          <p className="mt-4 text-sm text-mist">No winners added yet.</p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {winners.map((w) => (
              <div key={w.id} className="rounded-2xl border hairline bg-ink/50 p-4">
                <span className="rounded-full bg-sun px-2.5 py-0.5 text-xs font-medium text-ink">{w.position}</span>
                <p className="font-display mt-2.5 text-base">{w.team}</p>
                {w.project && <p className="text-xs text-sun/90">{w.project}</p>}
                <p className="mt-1 text-xs text-mist">{w.members.join(", ")}</p>
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => openWinner(w)} className={btnSecondary}>
                    <Pencil size={12} /> Edit
                  </button>
                  <button type="button" onClick={() => removeWinner(w)} className={btnDanger}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-black/80 p-4 backdrop-blur-sm" onClick={() => setEditing(null)}>
          <form onSubmit={saveEvent} onClick={(e) => e.stopPropagation()} className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-sun/25 bg-panel p-6 sm:p-8">
            <div className="flex items-center justify-between border-b hairline pb-4">
              <h3 className="font-display text-xl">{editing.id ? `Edit ${editing.title}` : "Add event"}</h3>
              <button type="button" onClick={() => setEditing(null)} className="rounded-full border hairline p-2 text-mist hover:text-white">
                <X size={16} />
              </button>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="text-xs text-mist">Title</span>
                <input required className={inputCls} value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </label>
              <label>
                <span className="text-xs text-mist">Type</span>
                <select className={inputCls} value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value as ClubEvent["type"] })}>
                  {VALID_EVENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="text-xs text-mist">Venue</span>
                <input className={inputCls} value={editing.venue ?? ""} onChange={(e) => setEditing({ ...editing, venue: e.target.value })} />
              </label>
              <label>
                <span className="text-xs text-mist">Start date</span>
                <input type="date" className={inputCls} value={editing.date ?? ""} onChange={(e) => setEditing({ ...editing, date: e.target.value })} />
              </label>
              <label>
                <span className="text-xs text-mist">End date (optional)</span>
                <input type="date" className={inputCls} value={editing.endDate ?? ""} onChange={(e) => setEditing({ ...editing, endDate: e.target.value })} />
              </label>
              <label className="sm:col-span-2">
                <span className="text-xs text-mist">Description</span>
                <textarea required rows={3} className={inputCls} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </label>
              <label className="sm:col-span-2">
                <span className="text-xs text-mist">Key activities (one per line)</span>
                <textarea rows={3} className={inputCls} value={activitiesText} onChange={(e) => setActivitiesText(e.target.value)} />
              </label>
              <label>
                <span className="text-xs text-mist">Participants (e.g. 120 students)</span>
                <input className={inputCls} value={editing.participants ?? ""} onChange={(e) => setEditing({ ...editing, participants: e.target.value })} />
              </label>
              <label>
                <span className="text-xs text-mist">Outcome</span>
                <input className={inputCls} value={editing.outcome ?? ""} onChange={(e) => setEditing({ ...editing, outcome: e.target.value })} />
              </label>
              <label>
                <span className="text-xs text-mist">Registration URL</span>
                <input className={inputCls} value={editing.registrationUrl ?? ""} onChange={(e) => setEditing({ ...editing, registrationUrl: e.target.value })} />
              </label>
              <label>
                <span className="text-xs text-mist">Report URL</span>
                <input className={inputCls} value={editing.reportUrl ?? ""} onChange={(e) => setEditing({ ...editing, reportUrl: e.target.value })} />
              </label>
              <div className="sm:col-span-2">
                <ImageUploadField label="Banner image" value={editing.image ?? ""} folder="events" onChange={(url) => setEditing({ ...editing, image: url })} />
              </div>
              <label className="flex items-center gap-2.5 sm:col-span-2">
                <input type="checkbox" checked={Boolean(editing.placeholder)} onChange={(e) => setEditing({ ...editing, placeholder: e.target.checked })} className="size-4 accent-amber-400" />
                <span className="text-sm text-mist">Mark as placeholder template</span>
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t hairline pt-4">
              <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={btnPrimary}>
                {saving && <Loader2 size={15} className="animate-spin" />}
                Save event
              </button>
            </div>
          </form>
        </div>
      )}

      {editingWinner && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-black/80 p-4 backdrop-blur-sm" onClick={() => setEditingWinner(null)}>
          <form onSubmit={saveWinner} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-3xl border border-sun/25 bg-panel p-6">
            <div className="flex items-center justify-between border-b hairline pb-4">
              <h3 className="font-display text-lg">{editingWinner.id ? "Edit winner" : "Add winner"}</h3>
              <button type="button" onClick={() => setEditingWinner(null)} className="rounded-full border hairline p-2 text-mist hover:text-white">
                <X size={16} />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <label className="block">
                <span className="text-xs text-mist">Event</span>
                <select className={inputCls} value={editingWinner.eventId} onChange={(e) => setEditingWinner({ ...editingWinner, eventId: e.target.value })}>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs text-mist">Position (e.g. 1st Place, Best Innovation)</span>
                <input required className={inputCls} value={editingWinner.position} onChange={(e) => setEditingWinner({ ...editingWinner, position: e.target.value })} />
              </label>
              <label className="block">
                <span className="text-xs text-mist">Team name</span>
                <input required className={inputCls} value={editingWinner.team} onChange={(e) => setEditingWinner({ ...editingWinner, team: e.target.value })} />
              </label>
              <label className="block">
                <span className="text-xs text-mist">Project name (optional)</span>
                <input className={inputCls} value={editingWinner.project ?? ""} onChange={(e) => setEditingWinner({ ...editingWinner, project: e.target.value })} />
              </label>
              <label className="block">
                <span className="text-xs text-mist">Members (comma separated)</span>
                <input className={inputCls} value={winnerMembersText} onChange={(e) => setWinnerMembersText(e.target.value)} placeholder="Alice, Bob, Charlie" />
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setEditingWinner(null)} className={btnSecondary}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={btnPrimary}>
                Save winner
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
