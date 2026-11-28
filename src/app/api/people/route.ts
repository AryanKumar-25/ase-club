import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { deletePerson, getPublicContent, upsertPerson } from "@/lib/db";
import { revalidatePublicSite } from "@/lib/revalidate";
import { apiErrorResponse, cleanOptionalString, cleanRoles, cleanString, cleanUrl, slugify } from "@/lib/validation";
import type { Person, SocialLinks } from "@/data/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const { people } = await getPublicContent();
  return NextResponse.json(people);
}

async function savePerson(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

  const name = cleanString(body.name, 120);
  if (!name) return NextResponse.json({ error: "Name is required." }, { status: 400 });

  const roles = cleanRoles(body.roles);
  if (roles.length === 0) {
    return NextResponse.json({ error: "At least one valid role is required." }, { status: 400 });
  }

  let id = cleanString(body.id, 80);
  if (!id) {
    const base = slugify(name) || "member";
    const { people } = await getPublicContent();
    id = people.some((p) => p.id === base) ? `${base}-${crypto.randomBytes(2).toString("hex")}` : base;
  }

  const yearRaw = body.year;
  const year = typeof yearRaw === "number" && yearRaw >= 1 && yearRaw <= 5 ? Math.round(yearRaw) : null;

  const rawLinks = body.links && typeof body.links === "object" ? (body.links as Record<string, unknown>) : undefined;
  const links: SocialLinks = {};
  if (rawLinks) {
    const linkedin = cleanUrl(rawLinks.linkedin);
    const github = cleanUrl(rawLinks.github);
    const instagram = cleanUrl(rawLinks.instagram);
    const website = cleanUrl(rawLinks.website);
    const email = cleanOptionalString(rawLinks.email, 160);
    if (linkedin) links.linkedin = linkedin;
    if (github) links.github = github;
    if (instagram) links.instagram = instagram;
    if (website) links.website = website;
    if (email) links.email = email;
  }

  const person: Person = {
    id,
    name,
    department: cleanOptionalString(body.department, 40) ?? null,
    year,
    roles,
    designation: cleanOptionalString(body.designation, 160),
    photo: cleanUrl(body.photo),
    bio: cleanOptionalString(body.bio, 1000),
    links: Object.keys(links).length ? links : undefined,
    sortOrder: typeof body.sortOrder === "number" ? body.sortOrder : undefined,
  };

  try {
    const saved = await upsertPerson(person);
    revalidatePublicSite();
    return NextResponse.json(saved);
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function POST(req: Request) {
  return savePerson(req);
}

export async function PUT(req: Request) {
  return savePerson(req);
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { searchParams } = new URL(req.url);
  const id = cleanString(searchParams.get("id"), 80);
  if (!id) return NextResponse.json({ error: "Missing person id." }, { status: 400 });

  try {
    await deletePerson(id);
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
