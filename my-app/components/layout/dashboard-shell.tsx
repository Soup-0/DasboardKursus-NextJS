import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { DashboardFrame } from "@/components/layout/dashboard-frame";
import { getCurrentAkun } from "@/lib/auth";
import { destroySession, requireSession } from "@/lib/session";

export async function DashboardShell({ children }: { children: ReactNode }) {
  await requireSession();
  const akun = await getCurrentAkun();

  if (!akun) {
    await destroySession();
    redirect("/login");
  }

  return (
    <DashboardFrame peran={akun.peran} nama={akun.nama}>
      {children}
    </DashboardFrame>
  );
}
