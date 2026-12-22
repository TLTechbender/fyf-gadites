import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/auth";
import { getStore } from "@/lib/store";
import { AdminShell } from "@/components/admin/AdminShell";
import type { EventEdition } from "@/content/schema";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");

  let editions: EventEdition[] = [];
  try {
    editions = await getStore().listEditions();
  } catch {
    // The shell still renders; pages show their own errors.
  }

  return (
    <Suspense fallback={null}>
      <AdminShell user={user} editions={editions}>
        {children}
      </AdminShell>
    </Suspense>
  );
}
