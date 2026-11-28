import { NextResponse } from "next/server";
import { getBackendMode } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    mode: getBackendMode(),
    timestamp: new Date().toISOString(),
  });
}
