import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/features/admin/lib/adminSession";
import { AdminShellSkeleton } from "@/features/admin/components/AdminShellSkeleton";
import { AdminShell } from "@/features/admin/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");

  return (
    <Suspense fallback={<AdminShellSkeleton />}>
      <AdminShell user={user}>{children}</AdminShell>
    </Suspense>
  );
}
