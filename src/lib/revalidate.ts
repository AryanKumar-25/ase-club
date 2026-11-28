import { revalidatePath } from "next/cache";

const PUBLIC_PATHS = ["/", "/about", "/events", "/gallery", "/team"];

export function revalidatePublicSite() {
  for (const p of PUBLIC_PATHS) {
    try {
      revalidatePath(p);
    } catch {
      // Safe no-op outside Next.js request context
    }
  }
}
