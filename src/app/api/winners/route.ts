import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { deleteWinner, getPublicContent, upsertWinner } from "@/lib/db";
import { revalidatePublicSite } from "@/lib/revalidate";
import { apiErrorResponse, cleanOptionalString, cleanString, cleanStringArray } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const { winners } = await getPublicContent();
  return NextResponse.json(winners);
}

async function saveWinner(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

  const position = cleanString(body.position, 60);
  const team = cleanString(body.team, 120);
  const eventId = cleanString(body.eventId, 80) || "i-solve";
  const members = cleanStringArray(body.members, 20, 120);
  if (!position || !team) {
    return NextResponse.json({ error: "Position and team name are required." }, { status: 400 });
  }

  const id = cleanString(body.id, 80) || `winner-${crypto.randomBytes(4).toString("hex")}`;
  try {
    const saved = await upsertWinner({
      id,
      eventId,
      position,
      team,
      members,
      project: cleanOptionalString(body.project, 200),
      sortOrder: typeof body.sortOrder === "number" ? body.sortOrder : undefined,
    });
    revalidatePublicSite();
    return NextResponse.json(saved);
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function POST(req: Request) {
  return saveWinner(req);
}

export async function PUT(req: Request) {
  return saveWinner(req);
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { searchParams } = new URL(req.url);
  const id = cleanString(searchParams.get("id"), 80);
  if (!id) return NextResponse.json({ error: "Missing winner id." }, { status: 400 });

  try {
    await deleteWinner(id);
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
