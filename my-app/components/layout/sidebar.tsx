"use client";

import Link from "next/link";
import { NAV_ITEMS, ROLE_HOME, type Peran } from "@/lib/permissions";
import { SidebarNav } from "@/components/layout/sidebar-nav";

function SidebarContent({
  peran,
  onNavigate,
}: {
  peran: Peran;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col bg-[#023859] px-4 py-6 text-white">
      <Link
        href={ROLE_HOME[peran]}
        onClick={onNavigate}
        className="flex items-center gap-[10px]"
      >
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-[6px] bg-[#f3f9fb] text-[14px] font-bold text-[#023859]"
        >
          K
        </span>
        <span className="truncate text-[15px] font-semibold text-white">
          Kursus
        </span>
      </Link>

      <SidebarNav
        peran={peran}
        items={NAV_ITEMS[peran]}
        onNavigate={onNavigate}
      />
    </div>
  );
}

export function Sidebar({
  peran,
  mobileOpen,
  onClose,
}: {
  peran: Peran;
  mobileOpen: boolean;
  onClose: () => void;
}) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 lg:block">
        <SidebarContent peran={peran} />
      </aside>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
        >
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={onClose}
            className="fixed inset-0 bg-[#011c40]/50"
          />
          <aside className="relative z-10 flex w-60 max-w-[80vw] flex-col shadow-xl">
            <SidebarContent peran={peran} onNavigate={onClose} />
          </aside>
        </div>
      ) : null}
    </>
  );
}
