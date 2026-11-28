import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { deleteEvent, getPublicContent, upsertEvent } from "@/lib/db";
import { revalidatePublicSite } from "@/lib/revalidate";
import {
  apiErrorResponse,
  cleanOptionalString,
  cleanString,
  cleanStringArray,
  cleanUrl,
  slugify,
  VALID_EVENT_TYPES,
} from "@/lib/validation";
import type { ClubEvent } from "@/data/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const { events, winners } = await getPublicContent();
  return NextResponse.json({ events, winners });
}

async function saveEvent(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

  const title = cleanString(body.title, 160);
  const description = cleanString(body.description, 2000);
  const typeRaw = cleanString(body.type, 40) as ClubEvent["type"];
  if (!title || !description || !VALID_EVENT_TYPES.includes(typeRaw)) {
    return NextResponse.json({ error: "Title, valid type, and description are required." }, { status: 400 });
  }

  let id = cleanString(body.id, 80);
  if (!id) {
    const base = slugify(title) || "event";
    const { events } = await getPublicContent();
    id = events.some((e) => e.id === base) ? `${base}-${crypto.randomBytes(2).toString("hex")}` : base;
  }

  const dateVal = cleanOptionalString(body.date, 20);
  const endDateVal = cleanOptionalString(body.endDate, 20);

  const event: ClubEvent = {
    id,
    title,
    type: typeRaw,
    date: dateVal && /^\d{4}-\d{2}-\d{2}$/.test(dateVal) ? dateVal : undefined,
    endDate: endDateVal && /^\d{4}-\d{2}-\d{2}$/.test(endDateVal) ? endDateVal : undefined,
    venue: cleanOptionalString(body.venue, 200),
    description,
    keyActivities: cleanStringArray(body.keyActivities, 20, 300),
    outcome: cleanOptionalString(body.outcome, 500),
    organisers: cleanOptionalString(body.organisers, 300),
    participants: cleanOptionalString(body.participants, 120),
    registrationUrl: cleanUrl(body.registrationUrl),
    reportUrl: cleanUrl(body.reportUrl),
    photosUrl: cleanUrl(body.photosUrl),
    image: cleanUrl(body.image),
    placeholder: Boolean(body.placeholder),
    sortOrder: typeof body.sortOrder === "number" ? body.sortOrder : undefined,
  };

  if (event.keyActivities && event.keyActivities.length === 0) {
    delete event.keyActivities;
  }

  try {
    const saved = await upsertEvent(event);
    revalidatePublicSite();
    return NextResponse.json(saved);
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function POST(req: Request) {
  return saveEvent(req);
}

export async function PUT(req: Request) {
  return saveEvent(req);
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { searchParams } = new URL(req.url);
  const id = cleanString(searchParams.get("id"), 80);
  if (!id) return NextResponse.json({ error: "Missing event id." }, { status: 400 });

  try {
    await deleteEvent(id);
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
