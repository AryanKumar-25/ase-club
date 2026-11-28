import type { Metadata } from "next";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAdminPasswordHash, getBackendMode, isPersistentStorageReady } from "@/lib/db";
import AdminApp from "@/components/admin/AdminApp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin CMS",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const usingEnvPassword = Boolean(process.env.ADMIN_PASSWORD);
  const dbHash = usingEnvPassword ? null : await getAdminPasswordHash();

  return (
    <AdminApp
      initialAuth={{
        authenticated,
        usingEnvPassword,
        needsSetup: !usingEnvPassword && !dbHash,
        mode: getBackendMode(),
        writable: isPersistentStorageReady(),
      }}
    />
  );
}
