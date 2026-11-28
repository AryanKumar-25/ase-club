import { NextResponse } from "next/server";
import { getPublicContent } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getPublicContent();
  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}
