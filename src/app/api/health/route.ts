import { NextResponse } from "next/server";
import { getBackendMode, isPersistentStorageReady } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    mode: getBackendMode(),
    writable: isPersistentStorageReady(),
    timestamp: new Date().toISOString(),
  });
}
