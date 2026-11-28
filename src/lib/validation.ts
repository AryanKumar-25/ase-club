import { NextResponse } from "next/server";
import type { Role, RoleTitle } from "@/data/types";

export function apiErrorResponse(err: unknown) {
  const message = err instanceof Error ? err.message : "Server error.";
  const status = message.includes("read-only") || message.includes("Supabase") ? 503 : 500;
  return NextResponse.json({ error: message }, { status });
}

export const VALID_ROLES: RoleTitle[] = [
  "Faculty Coordinator",
  "President",
  "Vice President",
  "General Secretary",
  "Domain Lead",
  "Member",
];

export const VALID_EVENT_TYPES = ["Hackathon", "Workshop", "Technical session", "Other"] as const;

export const VALID_APPLICATION_STATUSES = ["pending", "shortlisted", "accepted", "rejected"] as const;

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export function cleanString(v: unknown, max = 500): string {
  if (typeof v !== "string") return "";
  return v.trim().slice(0, max);
}

export function cleanOptionalString(v: unknown, max = 500): string | undefined {
  const s = cleanString(v, max);
  return s ? s : undefined;
}

export function cleanUrl(v: unknown): string | undefined {
  const s = cleanString(v, 1000);
  if (!s) return undefined;
  if (s.startsWith("/") || s.startsWith("http://") || s.startsWith("https://")) {
    return s;
  }
  return undefined;
}

export function cleanRoles(input: unknown): Role[] {
  if (!Array.isArray(input)) return [];
  const roles: Role[] = [];
  for (const item of input) {
    if (!item || typeof item !== "object") continue;
    const title = (item as { title?: unknown }).title;
    const domain = (item as { domain?: unknown }).domain;
    if (typeof title !== "string" || !VALID_ROLES.includes(title as RoleTitle)) continue;
    const cleaned: Role = { title: title as RoleTitle };
    if (typeof domain === "string" && domain.trim()) {
      cleaned.domain = domain.trim();
    }
    roles.push(cleaned);
  }
  return roles;
}

export function cleanStringArray(input: unknown, maxItems = 50, maxLen = 300): string[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((x) => (typeof x === "string" ? x.trim().slice(0, maxLen) : ""))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function isValidEmail(email: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
}
