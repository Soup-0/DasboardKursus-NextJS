import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { Sidebar } from "@/components/layout/sidebar";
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
    <div className="min-h-screen bg-[#f3f9fb]">
      <Sidebar peran={akun.peran} nama={akun.nama} email={akun.email} />
      <div className="lg:pl-60">
        <AppHeader peran={akun.peran} nama={akun.nama} email={akun.email} />
        <main className="mx-auto w-full max-w-[1200px] p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
