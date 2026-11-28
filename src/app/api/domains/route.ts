import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { deleteDomain, getPublicContent, upsertDomain } from "@/lib/db";
import { revalidatePublicSite } from "@/lib/revalidate";
import { apiErrorResponse, cleanString, slugify } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const { domains } = await getPublicContent();
  return NextResponse.json(domains);
}

async function saveDomain(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

  const name = cleanString(body.name, 80);
  const slug = slugify(cleanString(body.slug, 64) || name);
  const description = cleanString(body.description, 800);
  const focus = cleanString(body.focus, 200);
  if (!slug || !name || !description || !focus) {
    return NextResponse.json({ error: "Name, description, and focus are required." }, { status: 400 });
  }

  const sortOrder = typeof body.sortOrder === "number" ? body.sortOrder : undefined;
  try {
    const saved = await upsertDomain({ slug, name, description, focus, sortOrder });
    revalidatePublicSite();
    return NextResponse.json(saved);
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function POST(req: Request) {
  return saveDomain(req);
}

export async function PUT(req: Request) {
  return saveDomain(req);
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { searchParams } = new URL(req.url);
  const slug = cleanString(searchParams.get("slug"), 64);
  if (!slug) return NextResponse.json({ error: "Missing domain slug." }, { status: 400 });

  try {
    await deleteDomain(slug);
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
