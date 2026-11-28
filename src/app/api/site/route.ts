import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getPublicContent, updateSiteSettings } from "@/lib/db";
import { revalidatePublicSite } from "@/lib/revalidate";
import { apiErrorResponse, cleanOptionalString, cleanString, cleanStringArray, cleanUrl } from "@/lib/validation";
import type { SiteSettings } from "@/data/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const { site } = await getPublicContent();
  return NextResponse.json(site);
}

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await req.json().catch(() => null)) as Partial<SiteSettings> | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { site: current } = await getPublicContent();
  const objectives = body.objectives ? cleanStringArray(body.objectives, 12, 400) : current.objectives;

  let departmentNames = current.departmentNames;
  if (body.departmentNames && typeof body.departmentNames === "object") {
    const cleanedDepts: Record<string, string> = {};
    for (const [k, v] of Object.entries(body.departmentNames)) {
      const code = cleanString(k, 20).toUpperCase();
      const label = cleanString(v, 120);
      if (code && label) cleanedDepts[code] = label;
    }
    if (Object.keys(cleanedDepts).length > 0) departmentNames = cleanedDepts;
  }

  const next: SiteSettings = {
    shortName: cleanString(body.shortName ?? current.shortName, 24) || current.shortName,
    name: cleanString(body.name ?? current.name, 120) || current.name,
    institution: cleanString(body.institution ?? current.institution, 160) || current.institution,
    location: cleanString(body.location ?? current.location, 120) || current.location,
    headline: cleanString(body.headline ?? current.headline, 140) || current.headline,
    subtitle: cleanString(body.subtitle ?? current.subtitle, 300) || current.subtitle,
    introduction: cleanString(body.introduction ?? current.introduction, 1500) || current.introduction,
    vision: cleanString(body.vision ?? current.vision, 600) || current.vision,
    mission: cleanString(body.mission ?? current.mission, 600) || current.mission,
    objectives: objectives.length ? objectives : current.objectives,
    coreCommitteeNote: cleanString(body.coreCommitteeNote ?? current.coreCommitteeNote, 400) || current.coreCommitteeNote,
    social: {
      instagram: cleanUrl(body.social?.instagram) ?? current.social.instagram,
      linkedin: cleanUrl(body.social?.linkedin) ?? current.social.linkedin,
      github: body.social && "github" in body.social ? cleanUrl(body.social.github) : current.social.github,
      website: body.social && "website" in body.social ? cleanUrl(body.social.website) : current.social.website,
    },
    email: "email" in body ? cleanOptionalString(body.email, 160) ?? null : current.email,
    contactPerson: "contactPerson" in body ? cleanOptionalString(body.contactPerson, 160) ?? null : current.contactPerson,
    tagline: "tagline" in body ? cleanOptionalString(body.tagline, 200) ?? null : current.tagline,
    iSolveUrl: "iSolveUrl" in body ? cleanUrl(body.iSolveUrl) ?? null : current.iSolveUrl,
    iSolveCtaTitle: cleanString(body.iSolveCtaTitle ?? current.iSolveCtaTitle, 140) || current.iSolveCtaTitle,
    iSolveCtaText: cleanString(body.iSolveCtaText ?? current.iSolveCtaText, 400) || current.iSolveCtaText,
    iSolveCtaLabel: cleanString(body.iSolveCtaLabel ?? current.iSolveCtaLabel, 60) || current.iSolveCtaLabel,
    url: cleanUrl(body.url) ?? current.url,
    departmentNames,
  };

  try {
    const saved = await updateSiteSettings(next);
    revalidatePublicSite();
    return NextResponse.json(saved);
  } catch (err) {
    return apiErrorResponse(err);
  }
}
