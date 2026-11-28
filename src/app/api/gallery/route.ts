import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { addAlbum, deleteAlbum, deletePhoto, getPublicContent, upsertPhoto } from "@/lib/db";
import { revalidatePublicSite } from "@/lib/revalidate";
import { apiErrorResponse, cleanOptionalString, cleanString, cleanUrl } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const { albums, photos } = await getPublicContent();
  return NextResponse.json({ albums, photos });
}

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

  try {
    if (body.kind === "album") {
      const name = cleanString(body.name, 80);
      if (!name) return NextResponse.json({ error: "Album name is required." }, { status: 400 });
      const albums = await addAlbum(name);
      revalidatePublicSite();
      return NextResponse.json({ albums });
    }

    const src = cleanUrl(body.src);
    const album = cleanString(body.album, 80) || "Other";
    if (!src) return NextResponse.json({ error: "A valid image URL or uploaded image is required." }, { status: 400 });

    const id = cleanString(body.id, 80) || `photo-${crypto.randomBytes(4).toString("hex")}`;
    const saved = await upsertPhoto({
      id,
      src,
      album,
      caption: cleanOptionalString(body.caption, 300),
      credit: cleanOptionalString(body.credit, 120),
    });
    revalidatePublicSite();
    return NextResponse.json(saved);
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function PUT(req: Request) {
  return POST(req);
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { searchParams } = new URL(req.url);
  const kind = searchParams.get("kind");

  try {
    if (kind === "album") {
      const name = cleanString(searchParams.get("name"), 80);
      if (!name) return NextResponse.json({ error: "Album name is required." }, { status: 400 });
      const albums = await deleteAlbum(name);
      revalidatePublicSite();
      return NextResponse.json({ albums });
    }

    const id = cleanString(searchParams.get("id"), 80);
    if (!id) return NextResponse.json({ error: "Photo id is required." }, { status: 400 });
    await deletePhoto(id);
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
