import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import type {
  Achievement,
  ApplicationInput,
  ApplicationRecord,
  ApplicationStatus,
  ClubEvent,
  DatabaseState,
  Domain,
  EventWinner,
  GalleryPhoto,
  Person,
  SiteSettings,
} from "@/data/types";
import { createInitialSeed } from "./seed";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const SUPABASE_BUCKET = "ase-media";

function isReadOnlyHost(): boolean {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY);
}

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (url && serviceKey) {
    return { url, serviceKey };
  }
  return null;
}

export function getBackendMode(): "supabase" | "local" {
  return getSupabaseConfig() ? "supabase" : "local";
}

export function isPersistentStorageReady(): boolean {
  return Boolean(getSupabaseConfig()) || !isReadOnlyHost();
}

// ---------- Local JSON file store (zero-config, atomic writes + mutex) ----------

let writeQueue: Promise<unknown> = Promise.resolve();

function withLocalLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.catch(() => {});
  return next;
}

async function readLocalDb(): Promise<DatabaseState> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<DatabaseState>;
    const seed = createInitialSeed();
    return {
      site: { ...seed.site, ...(parsed.site || {}), social: { ...seed.site.social, ...(parsed.site?.social || {}) } },
      domains: Array.isArray(parsed.domains) ? parsed.domains : seed.domains,
      people: Array.isArray(parsed.people) ? parsed.people : seed.people,
      events: Array.isArray(parsed.events) ? parsed.events : seed.events,
      winners: Array.isArray(parsed.winners) ? parsed.winners : seed.winners,
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : seed.achievements,
      albums: Array.isArray(parsed.albums) ? parsed.albums : seed.albums,
      photos: Array.isArray(parsed.photos) ? parsed.photos : seed.photos,
      applications: Array.isArray(parsed.applications) ? parsed.applications : seed.applications,
      adminPasswordHash: parsed.adminPasswordHash ?? null,
    };
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException)?.code === "ENOENT") {
      return createInitialSeed();
    }
    throw err;
  }
}

async function writeLocalDb(state: DatabaseState): Promise<void> {
  if (isReadOnlyHost()) {
    throw new Error(
      "Serverless read-only filesystem: add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables to save changes.",
    );
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = `${DB_FILE}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(state, null, 2), "utf8");
  await fs.rename(tmpFile, DB_FILE);
}

async function mutateLocalDb<T>(fn: (state: DatabaseState) => T | Promise<T>): Promise<T> {
  return withLocalLock(async () => {
    const state = await readLocalDb();
    const result = await fn(state);
    await writeLocalDb(state);
    return result;
  });
}

// ---------- Supabase REST helper ----------

async function sbFetch<T>(
  cfg: { url: string; serviceKey: string },
  endpoint: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${cfg.url}/rest/v1/${endpoint}`, {
    ...init,
    cache: "no-store",
    headers: {
      apikey: cfg.serviceKey,
      Authorization: `Bearer ${cfg.serviceKey}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Supabase error ${res.status}: ${text || res.statusText}`);
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

function mapPersonFromSb(row: Record<string, unknown>): Person {
  return {
    id: String(row.id),
    name: String(row.name),
    department: (row.department as string | null) ?? null,
    year: typeof row.year === "number" ? row.year : null,
    roles: Array.isArray(row.roles) ? (row.roles as Person["roles"]) : [],
    designation: (row.designation as string | undefined) || undefined,
    photo: (row.photo as string | undefined) || undefined,
    bio: (row.bio as string | undefined) || undefined,
    links: (row.links as Person["links"]) || undefined,
    sortOrder: typeof row.sort_order === "number" ? row.sort_order : 0,
  };
}

function mapPersonToSb(p: Person) {
  return {
    id: p.id,
    name: p.name,
    department: p.department,
    year: p.year,
    roles: p.roles,
    designation: p.designation ?? null,
    photo: p.photo ?? null,
    bio: p.bio ?? null,
    links: p.links ?? null,
    sort_order: p.sortOrder ?? 0,
  };
}

function mapEventFromSb(row: Record<string, unknown>): ClubEvent {
  return {
    id: String(row.id),
    title: String(row.title),
    type: row.type as ClubEvent["type"],
    date: (row.date as string | undefined) || undefined,
    endDate: (row.end_date as string | undefined) || undefined,
    venue: (row.venue as string | undefined) || undefined,
    description: String(row.description),
    keyActivities: Array.isArray(row.key_activities) ? (row.key_activities as string[]) : undefined,
    outcome: (row.outcome as string | undefined) || undefined,
    organisers: (row.organisers as string | undefined) || undefined,
    participants: (row.participants as string | undefined) || undefined,
    registrationUrl: (row.registration_url as string | undefined) || undefined,
    reportUrl: (row.report_url as string | undefined) || undefined,
    photosUrl: (row.photos_url as string | undefined) || undefined,
    image: (row.image as string | undefined) || undefined,
    placeholder: Boolean(row.placeholder),
    sortOrder: typeof row.sort_order === "number" ? row.sort_order : 0,
  };
}

function mapEventToSb(e: ClubEvent) {
  return {
    id: e.id,
    title: e.title,
    type: e.type,
    date: e.date ?? null,
    end_date: e.endDate ?? null,
    venue: e.venue ?? null,
    description: e.description,
    key_activities: e.keyActivities ?? null,
    outcome: e.outcome ?? null,
    organisers: e.organisers ?? null,
    participants: e.participants ?? null,
    registration_url: e.registrationUrl ?? null,
    report_url: e.reportUrl ?? null,
    photos_url: e.photosUrl ?? null,
    image: e.image ?? null,
    placeholder: Boolean(e.placeholder),
    sort_order: e.sortOrder ?? 0,
  };
}

let sbSeeded = false;
async function ensureSupabaseSeeded(cfg: { url: string; serviceKey: string }) {
  if (sbSeeded) return;
  const rows = await sbFetch<{ id: string }[]>(cfg, "site_settings?id=eq.default&select=id");
  if (rows.length > 0) {
    sbSeeded = true;
    return;
  }
  const seed = createInitialSeed();
  await sbFetch(cfg, "site_settings", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ id: "default", data: seed.site }),
  });
  if (seed.domains.length) {
    await sbFetch(cfg, "domains", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify(
        seed.domains.map((d, i) => ({
          slug: d.slug,
          name: d.name,
          description: d.description,
          focus: d.focus,
          sort_order: d.sortOrder ?? i,
        })),
      ),
    });
  }
  if (seed.people.length) {
    await sbFetch(cfg, "people", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify(seed.people.map(mapPersonToSb)),
    });
  }
  if (seed.events.length) {
    await sbFetch(cfg, "events", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify(seed.events.map(mapEventToSb)),
    });
  }
  if (seed.albums.length) {
    await sbFetch(cfg, "gallery_albums", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify(seed.albums.map((name, i) => ({ name, sort_order: i }))),
    });
  }
  sbSeeded = true;
}

// ---------- Public Content Read ----------

export interface PublicSiteContent {
  site: SiteSettings;
  domains: Domain[];
  people: Person[];
  events: ClubEvent[];
  winners: EventWinner[];
  achievements: Achievement[];
  albums: string[];
  photos: GalleryPhoto[];
}

export async function getPublicContent(): Promise<PublicSiteContent> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    const db = await readLocalDb();
    return {
      site: db.site,
      domains: [...db.domains].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
      people: [...db.people].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
      events: [...db.events].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
      winners: [...db.winners].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
      achievements: db.achievements,
      albums: db.albums,
      photos: db.photos,
    };
  }

  await ensureSupabaseSeeded(cfg);
  const seed = createInitialSeed();
  const [siteRows, domainRows, peopleRows, eventRows, winnerRows, achievementRows, albumRows, photoRows] = await Promise.all([
    sbFetch<{ data: SiteSettings }[]>(cfg, "site_settings?id=eq.default&select=data"),
    sbFetch<Record<string, unknown>[]>(cfg, "domains?select=*&order=sort_order.asc"),
    sbFetch<Record<string, unknown>[]>(cfg, "people?select=*&order=sort_order.asc"),
    sbFetch<Record<string, unknown>[]>(cfg, "events?select=*&order=sort_order.asc"),
    sbFetch<Record<string, unknown>[]>(cfg, "event_winners?select=*&order=sort_order.asc"),
    sbFetch<Record<string, unknown>[]>(cfg, "achievements?select=*"),
    sbFetch<{ name: string }[]>(cfg, "gallery_albums?select=name&order=sort_order.asc"),
    sbFetch<Record<string, unknown>[]>(cfg, "gallery_photos?select=*&order=created_at.desc"),
  ]);

  return {
    site: { ...seed.site, ...(siteRows[0]?.data || {}) },
    domains: domainRows.map((d) => ({
      slug: String(d.slug),
      name: String(d.name),
      description: String(d.description),
      focus: String(d.focus),
      sortOrder: typeof d.sort_order === "number" ? d.sort_order : 0,
    })),
    people: peopleRows.map(mapPersonFromSb),
    events: eventRows.map(mapEventFromSb),
    winners: winnerRows.map((w) => ({
      id: String(w.id),
      eventId: String(w.event_id),
      position: String(w.position),
      team: String(w.team),
      members: Array.isArray(w.members) ? (w.members as string[]) : [],
      project: (w.project as string | undefined) || undefined,
      sortOrder: typeof w.sort_order === "number" ? w.sort_order : 0,
    })),
    achievements: achievementRows.map((a) => ({
      id: String(a.id),
      title: String(a.title),
      description: String(a.description),
      date: (a.date as string | undefined) || undefined,
      category: (a.category as string | undefined) || undefined,
      members: Array.isArray(a.members) ? (a.members as string[]) : undefined,
      link: (a.link as string | undefined) || undefined,
      image: (a.image as string | undefined) || undefined,
    })),
    albums: albumRows.map((a) => a.name),
    photos: photoRows.map((p) => ({
      id: String(p.id),
      src: String(p.src),
      caption: (p.caption as string | undefined) || undefined,
      album: String(p.album),
      credit: (p.credit as string | undefined) || undefined,
      createdAt: (p.created_at as string | undefined) || undefined,
    })),
  };
}

// ---------- Site Settings ----------

export async function updateSiteSettings(nextSite: SiteSettings): Promise<SiteSettings> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return mutateLocalDb((db) => {
      db.site = nextSite;
      return db.site;
    });
  }
  await ensureSupabaseSeeded(cfg);
  await sbFetch(cfg, "site_settings?id=eq.default", {
    method: "PATCH",
    body: JSON.stringify({ data: nextSite, updated_at: new Date().toISOString() }),
  });
  return nextSite;
}

// ---------- Domains ----------

export async function upsertDomain(domain: Domain): Promise<Domain> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return mutateLocalDb((db) => {
      const idx = db.domains.findIndex((d) => d.slug === domain.slug);
      if (idx >= 0) {
        db.domains[idx] = { ...db.domains[idx], ...domain };
        return db.domains[idx];
      }
      const created = { ...domain, sortOrder: domain.sortOrder ?? db.domains.length };
      db.domains.push(created);
      return created;
    });
  }
  await ensureSupabaseSeeded(cfg);
  await sbFetch(cfg, "domains", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({
      slug: domain.slug,
      name: domain.name,
      description: domain.description,
      focus: domain.focus,
      sort_order: domain.sortOrder ?? 0,
    }),
  });
  return domain;
}

export async function deleteDomain(slug: string): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    await mutateLocalDb((db) => {
      db.domains = db.domains.filter((d) => d.slug !== slug);
    });
    return;
  }
  await sbFetch(cfg, `domains?slug=eq.${encodeURIComponent(slug)}`, { method: "DELETE" });
}

// ---------- People ----------

export async function upsertPerson(person: Person): Promise<Person> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return mutateLocalDb((db) => {
      const idx = db.people.findIndex((p) => p.id === person.id);
      if (idx >= 0) {
        db.people[idx] = { ...person, sortOrder: person.sortOrder ?? db.people[idx].sortOrder ?? idx };
        return db.people[idx];
      }
      const created = { ...person, sortOrder: person.sortOrder ?? db.people.length };
      db.people.push(created);
      return created;
    });
  }
  await ensureSupabaseSeeded(cfg);
  await sbFetch(cfg, "people", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify(mapPersonToSb(person)),
  });
  return person;
}

export async function deletePerson(id: string): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    await mutateLocalDb((db) => {
      db.people = db.people.filter((p) => p.id !== id);
    });
    return;
  }
  await sbFetch(cfg, `people?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
}

// ---------- Events & Winners ----------

export async function upsertEvent(event: ClubEvent): Promise<ClubEvent> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return mutateLocalDb((db) => {
      const idx = db.events.findIndex((e) => e.id === event.id);
      if (idx >= 0) {
        db.events[idx] = { ...event, sortOrder: event.sortOrder ?? db.events[idx].sortOrder ?? idx };
        return db.events[idx];
      }
      const created = { ...event, sortOrder: event.sortOrder ?? db.events.length };
      db.events.push(created);
      return created;
    });
  }
  await ensureSupabaseSeeded(cfg);
  await sbFetch(cfg, "events", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify(mapEventToSb(event)),
  });
  return event;
}

export async function deleteEvent(id: string): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    await mutateLocalDb((db) => {
      db.events = db.events.filter((e) => e.id !== id);
      db.winners = db.winners.filter((w) => w.eventId !== id);
    });
    return;
  }
  await sbFetch(cfg, `events?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
  await sbFetch(cfg, `event_winners?event_id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function upsertWinner(winner: EventWinner): Promise<EventWinner> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return mutateLocalDb((db) => {
      const idx = db.winners.findIndex((w) => w.id === winner.id);
      if (idx >= 0) {
        db.winners[idx] = { ...winner, sortOrder: winner.sortOrder ?? db.winners[idx].sortOrder ?? idx };
        return db.winners[idx];
      }
      const created = { ...winner, sortOrder: winner.sortOrder ?? db.winners.length };
      db.winners.push(created);
      return created;
    });
  }
  await ensureSupabaseSeeded(cfg);
  await sbFetch(cfg, "event_winners", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({
      id: winner.id,
      event_id: winner.eventId,
      position: winner.position,
      team: winner.team,
      members: winner.members,
      project: winner.project ?? null,
      sort_order: winner.sortOrder ?? 0,
    }),
  });
  return winner;
}

export async function deleteWinner(id: string): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    await mutateLocalDb((db) => {
      db.winners = db.winners.filter((w) => w.id !== id);
    });
    return;
  }
  await sbFetch(cfg, `event_winners?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
}

// ---------- Achievements ----------

export async function upsertAchievement(item: Achievement): Promise<Achievement> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return mutateLocalDb((db) => {
      const idx = db.achievements.findIndex((a) => a.id === item.id);
      if (idx >= 0) {
        db.achievements[idx] = item;
      } else {
        db.achievements.unshift(item);
      }
      return item;
    });
  }
  await ensureSupabaseSeeded(cfg);
  await sbFetch(cfg, "achievements", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({
      id: item.id,
      title: item.title,
      description: item.description,
      date: item.date ?? null,
      category: item.category ?? null,
      members: item.members ?? null,
      link: item.link ?? null,
      image: item.image ?? null,
    }),
  });
  return item;
}

export async function deleteAchievement(id: string): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    await mutateLocalDb((db) => {
      db.achievements = db.achievements.filter((a) => a.id !== id);
    });
    return;
  }
  await sbFetch(cfg, `achievements?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
}

// ---------- Gallery ----------

export async function addAlbum(name: string): Promise<string[]> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return mutateLocalDb((db) => {
      if (!db.albums.includes(name)) db.albums.push(name);
      return db.albums;
    });
  }
  await ensureSupabaseSeeded(cfg);
  await sbFetch(cfg, "gallery_albums", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ name, sort_order: 99 }),
  });
  const rows = await sbFetch<{ name: string }[]>(cfg, "gallery_albums?select=name&order=sort_order.asc");
  return rows.map((r) => r.name);
}

export async function deleteAlbum(name: string): Promise<string[]> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return mutateLocalDb((db) => {
      db.albums = db.albums.filter((a) => a !== name);
      return db.albums;
    });
  }
  await sbFetch(cfg, `gallery_albums?name=eq.${encodeURIComponent(name)}`, { method: "DELETE" });
  const rows = await sbFetch<{ name: string }[]>(cfg, "gallery_albums?select=name&order=sort_order.asc");
  return rows.map((r) => r.name);
}

export async function upsertPhoto(photo: GalleryPhoto): Promise<GalleryPhoto> {
  const createdAt = photo.createdAt || new Date().toISOString();
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return mutateLocalDb((db) => {
      if (!db.albums.includes(photo.album)) db.albums.push(photo.album);
      const idx = db.photos.findIndex((p) => p.id === photo.id);
      const record = { ...photo, createdAt };
      if (idx >= 0) {
        db.photos[idx] = record;
      } else {
        db.photos.unshift(record);
      }
      return record;
    });
  }
  await ensureSupabaseSeeded(cfg);
  await addAlbum(photo.album);
  await sbFetch(cfg, "gallery_photos", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({
      id: photo.id,
      src: photo.src,
      caption: photo.caption ?? null,
      album: photo.album,
      credit: photo.credit ?? null,
      created_at: createdAt,
    }),
  });
  return { ...photo, createdAt };
}

export async function deletePhoto(id: string): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    await mutateLocalDb((db) => {
      db.photos = db.photos.filter((p) => p.id !== id);
    });
    return;
  }
  await sbFetch(cfg, `gallery_photos?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
}

// ---------- Applications ----------

export async function listApplications(): Promise<ApplicationRecord[]> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    const db = await readLocalDb();
    return [...db.applications].sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  const rows = await sbFetch<Record<string, unknown>[]>(cfg, "applications?select=*&order=created_at.desc");
  return rows.map((r) => ({
    id: String(r.id),
    created_at: String(r.created_at),
    name: String(r.name),
    email: String(r.email),
    department: String(r.department),
    year: Number(r.year),
    domain_preference: String(r.domain_preference),
    second_preference: (r.second_preference as string | null) ?? null,
    message: (r.message as string | null) ?? null,
    status: (r.status as ApplicationStatus) || "pending",
    notes: (r.notes as string | null) ?? null,
  }));
}

export async function createApplication(input: ApplicationInput): Promise<ApplicationRecord> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return mutateLocalDb((db) => {
      const record: ApplicationRecord = {
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        name: input.name,
        email: input.email,
        department: input.department,
        year: input.year,
        domain_preference: input.domain_preference,
        second_preference: input.second_preference ?? null,
        message: input.message ?? null,
        status: "pending",
        notes: null,
      };
      db.applications.unshift(record);
      return record;
    });
  }
  const rows = await sbFetch<ApplicationRecord[]>(cfg, "applications", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      name: input.name,
      email: input.email,
      department: input.department,
      year: input.year,
      domain_preference: input.domain_preference,
      second_preference: input.second_preference ?? null,
      message: input.message ?? null,
      status: "pending",
    }),
  });
  return rows[0];
}

export async function updateApplication(
  id: string,
  patch: { status?: ApplicationStatus; notes?: string | null },
): Promise<ApplicationRecord | null> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return mutateLocalDb((db) => {
      const item = db.applications.find((a) => a.id === id);
      if (!item) return null;
      if (patch.status) item.status = patch.status;
      if (patch.notes !== undefined) item.notes = patch.notes;
      return item;
    });
  }
  const rows = await sbFetch<ApplicationRecord[]>(cfg, `applications?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(patch),
  });
  return rows[0] ?? null;
}

export async function deleteApplication(id: string): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    await mutateLocalDb((db) => {
      db.applications = db.applications.filter((a) => a.id !== id);
    });
    return;
  }
  await sbFetch(cfg, `applications?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
}

// ---------- Admin Auth Config ----------

export async function getAdminPasswordHash(): Promise<string | null> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    const db = await readLocalDb();
    return db.adminPasswordHash ?? null;
  }
  const rows = await sbFetch<{ password_hash: string | null }[]>(cfg, "admin_config?id=eq.default&select=password_hash");
  return rows[0]?.password_hash ?? null;
}

export async function setAdminPasswordHash(passwordHash: string): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    await mutateLocalDb((db) => {
      db.adminPasswordHash = passwordHash;
    });
    return;
  }
  await sbFetch(cfg, "admin_config", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ id: "default", password_hash: passwordHash, updated_at: new Date().toISOString() }),
  });
}

// ---------- Media Upload & Retrieval ----------

const MIME_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

export async function saveUploadedMedia(file: File, folder = "general"): Promise<string> {
  const ext = MIME_EXT[file.type];
  if (!ext) {
    throw new Error("Unsupported file type. Upload a JPG, PNG, WebP, GIF, or AVIF image.");
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("File is too large. Maximum size is 10 MB.");
  }
  const safeFolder = folder.replace(/[^a-z0-9-]/gi, "").toLowerCase() || "general";
  const filename = `${safeFolder}-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  const cfg = getSupabaseConfig();
  if (!cfg) {
    if (isReadOnlyHost()) {
      throw new Error(
        "Image uploads on Vercel require Supabase Storage: set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables.",
      );
    }
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOADS_DIR, filename), bytes);
    return `/api/media/${filename}/`;
  }

  const uploadRes = await fetch(`${cfg.url}/storage/v1/object/${SUPABASE_BUCKET}/${filename}`, {
    method: "POST",
    headers: {
      apikey: cfg.serviceKey,
      Authorization: `Bearer ${cfg.serviceKey}`,
      "Content-Type": file.type,
      "x-upsert": "true",
    },
    body: bytes,
  });
  if (!uploadRes.ok) {
    const errText = await uploadRes.text().catch(() => "");
    throw new Error(`Supabase Storage upload failed (${uploadRes.status}): ${errText}`);
  }
  return `${cfg.url}/storage/v1/object/public/${SUPABASE_BUCKET}/${filename}`;
}

export async function readLocalMedia(filename: string): Promise<{ buffer: Buffer; contentType: string } | null> {
  const base = path.basename(filename);
  if (!/^[a-z0-9-]+\.(jpg|png|webp|gif|avif)$/i.test(base)) {
    return null;
  }
  const fullPath = path.join(UPLOADS_DIR, base);
  try {
    const buffer = await fs.readFile(fullPath);
    const ext = path.extname(base).toLowerCase();
    const contentType =
      ext === ".png"
        ? "image/png"
        : ext === ".webp"
          ? "image/webp"
          : ext === ".gif"
            ? "image/gif"
            : ext === ".avif"
              ? "image/avif"
              : "image/jpeg";
    return { buffer, contentType };
  } catch {
    return null;
  }
}
