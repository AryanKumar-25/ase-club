import { NextResponse } from "next/server";
import {
  attachSessionCookie,
  clearSessionCookie,
  constantTimeEquals,
  hashPassword,
  isAdminAuthenticated,
  requireAdmin,
  verifyPassword,
} from "@/lib/auth";
import { getAdminPasswordHash, getBackendMode, isPersistentStorageReady, setAdminPasswordHash } from "@/lib/db";
import { apiErrorResponse } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  const envPass = process.env.ADMIN_PASSWORD;
  const dbHash = envPass ? null : await getAdminPasswordHash();
  return NextResponse.json({
    authenticated,
    usingEnvPassword: Boolean(envPass),
    needsSetup: !envPass && !dbHash,
    mode: getBackendMode(),
    writable: isPersistentStorageReady(),
  });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    action?: string;
    password?: string;
    newPassword?: string;
  };

  if (body.action === "logout") {
    const res = NextResponse.json({ ok: true });
    clearSessionCookie(res, req);
    return res;
  }

  const envPass = process.env.ADMIN_PASSWORD;
  const password = typeof body.password === "string" ? body.password : "";

  if (body.action === "setup") {
    if (envPass) {
      return NextResponse.json({ error: "ADMIN_PASSWORD is set in environment variables." }, { status: 400 });
    }
    const existing = await getAdminPasswordHash();
    if (existing) {
      return NextResponse.json({ error: "Admin password is already configured." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Choose a password with at least 8 characters." }, { status: 400 });
    }
    try {
      await setAdminPasswordHash(hashPassword(password));
    } catch (err) {
      return apiErrorResponse(err);
    }
    const res = NextResponse.json({ ok: true });
    attachSessionCookie(res, req);
    return res;
  }

  if (body.action === "change-password") {
    const denied = await requireAdmin();
    if (denied) return denied;
    if (envPass) {
      return NextResponse.json(
        { error: "Password is managed by the ADMIN_PASSWORD environment variable." },
        { status: 400 },
      );
    }
    const currentHash = await getAdminPasswordHash();
    if (!currentHash || !verifyPassword(password, currentHash)) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 401 });
    }
    const nextPass = typeof body.newPassword === "string" ? body.newPassword : "";
    if (nextPass.length < 8) {
      return NextResponse.json({ error: "New password must be at least 8 characters." }, { status: 400 });
    }
    await setAdminPasswordHash(hashPassword(nextPass));
    return NextResponse.json({ ok: true });
  }

  // Default: login
  if (!password) {
    return NextResponse.json({ error: "Password is required." }, { status: 400 });
  }

  let valid = false;
  if (envPass) {
    valid = constantTimeEquals(password, envPass);
  } else {
    const storedHash = await getAdminPasswordHash();
    if (!storedHash) {
      return NextResponse.json({ error: "Admin password is not configured yet.", needsSetup: true }, { status: 400 });
    }
    valid = verifyPassword(password, storedHash);
  }

  if (!valid) {
    return NextResponse.json({ error: "Invalid password." }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  attachSessionCookie(res, req);
  return res;
}
