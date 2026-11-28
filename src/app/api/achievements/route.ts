import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { deleteAchievement, getPublicContent, upsertAchievement } from "@/lib/db";
import { revalidatePublicSite } from "@/lib/revalidate";
import { apiErrorResponse, cleanOptionalString, cleanString, cleanStringArray, cleanUrl } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const { achievements } = await getPublicContent();
  return NextResponse.json(achievements);
}

async function saveAchievement(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

  const title = cleanString(body.title, 160);
  const description = cleanString(body.description, 1000);
  if (!title || !description) {
    return NextResponse.json({ error: "Title and description are required." }, { status: 400 });
  }

  const id = cleanString(body.id, 80) || `ach-${crypto.randomBytes(4).toString("hex")}`;
  const members = cleanStringArray(body.members, 20, 120);
  try {
    const saved = await upsertAchievement({
      id,
      title,
      description,
      date: cleanOptionalString(body.date, 40),
      category: cleanOptionalString(body.category, 60),
      members: members.length ? members : undefined,
      link: cleanUrl(body.link),
      image: cleanUrl(body.image),
    });
    revalidatePublicSite();
    return NextResponse.json(saved);
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function POST(req: Request) {
  return saveAchievement(req);
}

export async function PUT(req: Request) {
  return saveAchievement(req);
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { searchParams } = new URL(req.url);
  const id = cleanString(searchParams.get("id"), 80);
  if (!id) return NextResponse.json({ error: "Missing achievement id." }, { status: 400 });

  try {
    await deleteAchievement(id);
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
