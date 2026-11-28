"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Award,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Loader2,
  LogOut,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import type {
  Achievement,
  ClubEvent,
  Domain,
  EventWinner,
  GalleryPhoto,
  Person,
  SiteSettings,
} from "@/data/types";
import { apiJson, btnPrimary, btnSecondary, inputCls } from "./AdminShared";
import SiteEditor from "./SiteEditor";
import TeamEditor from "./TeamEditor";
import EventsEditor from "./EventsEditor";
import GalleryEditor from "./GalleryEditor";
import { AchievementsEditor, DomainsEditor } from "./DomainsAndAchievementsEditor";

type Tab = "site" | "team" | "events" | "gallery" | "domains" | "achievements" | "security";

interface AuthStatus {
  authenticated: boolean;
  needsSetup: boolean;
  usingEnvPassword: boolean;
  mode: "local" | "supabase";
  writable: boolean;
}

interface ContentBundle {
  site: SiteSettings;
  domains: Domain[];
  people: Person[];
  events: ClubEvent[];
  winners: EventWinner[];
  achievements: Achievement[];
  albums: string[];
  photos: GalleryPhoto[];
}

export default function AdminApp({ initialAuth }: { initialAuth: AuthStatus }) {
  const [auth, setAuth] = useState<AuthStatus>(initialAuth);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authErr, setAuthErr] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<Tab>("site");
  const [content, setContent] = useState<ContentBundle | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ text: string; error?: boolean } | null>(null);

  const [curPass, setCurPass] = useState("");
  const [nextPass, setNextPass] = useState("");

  const notify = useCallback((text: string, error = false) => {
    setToast({ text, error });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const c = await apiJson<ContentBundle>("/api/content/");
      setContent(c);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load data.", true);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    if (auth.authenticated) {
      void loadDashboard();
    }
  }, [auth.authenticated, loadDashboard]);

  async function handleAuthSubmit(e: FormEvent) {
    e.preventDefault();
    setAuthErr("");
    if (auth.needsSetup && password !== confirmPassword) {
      setAuthErr("Passwords do not match.");
      return;
    }
    setAuthBusy(true);
    try {
      await apiJson("/api/auth/", {
        method: "POST",
        body: JSON.stringify({ action: auth.needsSetup ? "setup" : "login", password }),
      });
      setPassword("");
      setConfirmPassword("");
      setAuth((a) => ({ ...a, authenticated: true, needsSetup: false }));
    } catch (err) {
      setAuthErr(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setAuthBusy(false);
    }
  }

  async function logout() {
    await apiJson("/api/auth/", { method: "POST", body: JSON.stringify({ action: "logout" }) });
    setAuth((a) => ({ ...a, authenticated: false }));
    setContent(null);
  }

  async function changePassword(e: FormEvent) {
    e.preventDefault();
    try {
      await apiJson("/api/auth/", {
        method: "POST",
        body: JSON.stringify({ action: "change-password", password: curPass, newPassword: nextPass }),
      });
      setCurPass("");
      setNextPass("");
      notify("Admin password updated.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to update password.", true);
    }
  }

  if (!auth.authenticated) {
    return (
      <div className="mx-auto max-w-md px-5 pt-32 pb-20">
        <div className="glass rounded-3xl p-8">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs text-sun">
              <ShieldCheck size={15} /> ASE Club Admin CMS
            </span>
            <span className="rounded-full border hairline px-2.5 py-0.5 text-[11px] text-mist uppercase">{auth.mode} db</span>
          </div>
          <h1 className="font-display mt-4 text-2xl">{auth.needsSetup ? "Create Admin Password" : "Admin Sign In"}</h1>
          <p className="mt-2 text-sm text-mist">
            {auth.needsSetup
              ? "Set an administrator password (at least 8 characters) to manage site content, team members, events, gallery photos, and achievements."
              : "Sign in to update the ASE Club website."}
          </p>

          {!auth.writable && (
            <div className="mt-4 rounded-2xl border border-amber-300/40 bg-amber-300/10 p-3.5 text-xs text-amber-100">
              Running on a read-only serverless host without Supabase configured. Add{" "}
              <code className="text-sun">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
              <code className="text-sun">SUPABASE_SERVICE_ROLE_KEY</code>, and{" "}
              <code className="text-sun">ADMIN_PASSWORD</code> in Vercel Environment Variables and run{" "}
              <code className="text-sun">supabase/schema.sql</code> to save edits permanently.
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-xs text-mist">{auth.needsSetup ? "New password" : "Admin password"}</span>
              <input
                type="password"
                required
                minLength={auth.needsSetup ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
                autoFocus
              />
            </label>
            {auth.needsSetup && (
              <label className="block">
                <span className="text-xs text-mist">Confirm password</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputCls}
                />
              </label>
            )}
            {authErr && <p className="rounded-xl border border-red-400/40 bg-red-400/10 px-3.5 py-2.5 text-sm text-red-200">{authErr}</p>}
            <button type="submit" disabled={authBusy} className={`${btnPrimary} w-full`}>
              {authBusy && <Loader2 size={15} className="animate-spin" />}
              {auth.needsSetup ? "Save password & enter CMS" : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: typeof Settings; count?: number }[] = [
    { id: "site", label: "Site & Copy", icon: Settings },
    { id: "team", label: "Team", icon: Users, count: content?.people.length },
    { id: "events", label: "Events & Winners", icon: CalendarDays, count: content?.events.length },
    { id: "gallery", label: "Gallery", icon: ImageIcon, count: content?.photos.length },
    { id: "domains", label: "Domains", icon: Layers, count: content?.domains.length },
    { id: "achievements", label: "Achievements", icon: Award, count: content?.achievements.length },
    { id: "security", label: "Security", icon: KeyRound },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 pt-28 pb-20 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b hairline pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-medium tracking-wider text-sun uppercase">ASE Admin CMS</span>
            <span className="rounded-full border hairline px-2.5 py-0.5 text-[11px] text-mist uppercase">{auth.mode} storage</span>
          </div>
          <h1 className="font-display mt-2 text-3xl sm:text-4xl">Website Backend & Content</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/" target="_blank" className={btnSecondary}>
            View live site <ExternalLink size={14} />
          </Link>
          <button type="button" onClick={logout} className={btnSecondary}>
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </div>

      {!auth.writable && (
        <div className="mt-6 rounded-2xl border border-amber-300/40 bg-amber-300/10 px-5 py-3.5 text-sm text-amber-100">
          Read-only serverless environment detected. Connect Supabase (<code className="text-sun">NEXT_PUBLIC_SUPABASE_URL</code> +{" "}
          <code className="text-sun">SUPABASE_SERVICE_ROLE_KEY</code>) in Vercel Environment Variables and run{" "}
          <code className="text-sun">supabase/schema.sql</code> so updates and image uploads can be saved.
        </div>
      )}

      {toast && (
        <div
          role="status"
          className={`fixed right-5 bottom-5 z-[95] flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-md ${
            toast.error ? "border-red-400/50 bg-red-950/90 text-red-100" : "border-sun/40 bg-panel/95 text-paper"
          }`}
        >
          <CheckCircle2 size={16} className={toast.error ? "text-red-300" : "text-sun"} />
          {toast.text}
        </div>
      )}

      <nav className="no-scrollbar -mx-1 mt-6 flex gap-1.5 overflow-x-auto px-1 pb-2" aria-label="Admin sections">
        {tabs.map(({ id, label, icon: Icon, count }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm transition ${
              tab === id ? "bg-sun font-medium text-ink" : "border hairline text-mist hover:text-white"
            }`}
          >
            <Icon size={15} />
            {label}
            {typeof count === "number" && (
              <span className={`rounded-full px-1.5 py-0.5 text-[11px] ${tab === id ? "bg-black/15 text-ink" : "bg-white/10 text-mist"}`}>{count}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="mt-8">
        {loading || !content ? (
          <div className="glass flex min-h-[260px] items-center justify-center rounded-3xl">
            <Loader2 className="animate-spin text-sun" size={28} />
          </div>
        ) : (
          <>
            {tab === "site" && (
              <SiteEditor site={content.site} onSaved={(site) => setContent({ ...content, site })} notify={notify} />
            )}
            {tab === "team" && (
              <TeamEditor
                people={content.people}
                domains={content.domains}
                departments={content.site.departmentNames}
                onChange={(people) => setContent({ ...content, people })}
                notify={notify}
              />
            )}
            {tab === "events" && (
              <EventsEditor
                events={content.events}
                winners={content.winners}
                onEventsChange={(events) => setContent({ ...content, events })}
                onWinnersChange={(winners) => setContent({ ...content, winners })}
                notify={notify}
              />
            )}
            {tab === "gallery" && (
              <GalleryEditor
                albums={content.albums}
                photos={content.photos}
                onAlbumsChange={(albums) => setContent({ ...content, albums })}
                onPhotosChange={(photos) => setContent({ ...content, photos })}
                notify={notify}
              />
            )}
            {tab === "domains" && (
              <DomainsEditor domains={content.domains} onChange={(domains) => setContent({ ...content, domains })} notify={notify} />
            )}
            {tab === "achievements" && (
              <AchievementsEditor
                achievements={content.achievements}
                onChange={(achievements) => setContent({ ...content, achievements })}
                notify={notify}
              />
            )}
            {tab === "security" && (
              <div className="glass max-w-xl rounded-3xl p-6 sm:p-8">
                <h2 className="font-display text-xl">Admin Security</h2>
                <p className="mt-2 text-sm text-mist">
                  Storage backend: <strong className="text-paper">{auth.mode === "supabase" ? "Supabase Postgres + Storage" : "Local JSON + Uploads (data/)"}</strong>
                </p>
                {auth.usingEnvPassword ? (
                  <p className="mt-4 rounded-2xl border hairline bg-ink/60 p-4 text-sm text-mist">
                    The admin password is currently controlled by the <code className="text-sun">ADMIN_PASSWORD</code> environment variable. Update it in your environment configuration to change the password.
                  </p>
                ) : (
                  <form onSubmit={changePassword} className="mt-5 space-y-4">
                    <label className="block">
                      <span className="text-xs text-mist">Current password</span>
                      <input type="password" required value={curPass} onChange={(e) => setCurPass(e.target.value)} className={inputCls} />
                    </label>
                    <label className="block">
                      <span className="text-xs text-mist">New password (min 8 chars)</span>
                      <input type="password" required minLength={8} value={nextPass} onChange={(e) => setNextPass(e.target.value)} className={inputCls} />
                    </label>
                    <button type="submit" className={btnPrimary}>
                      Update password
                    </button>
                  </form>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
