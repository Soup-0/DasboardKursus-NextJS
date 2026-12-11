"use client";

import { useState, type ReactNode } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { Sidebar } from "@/components/layout/sidebar";
import type { Peran } from "@/lib/permissions";

export function DashboardFrame({
  peran,
  nama,
  children,
}: {
  peran: Peran;
  nama: string;
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f3f9fb]">
      <Sidebar
        peran={peran}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className="lg:pl-60">
        <AppHeader
          peran={peran}
          nama={nama}
          onOpenMenu={() => setMobileOpen(true)}
        />
        <main className="mx-auto w-full max-w-[1200px] px-6 py-7 lg:px-10 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
