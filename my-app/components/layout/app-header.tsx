"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/(dashboard)/actions";
import {
  NAV_ITEMS,
  ROLE_LABEL,
  type Peran,
} from "@/lib/permissions";
import { inisial } from "@/lib/utils";

export function AppHeader({
  peran,
  nama,
  email,
}: {
  peran: Peran;
  nama: string;
  email: string;
}) {
  const pathname = usePathname();
  const items = NAV_ITEMS[peran];
  const current =
    items.find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    ) ?? items[0];

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-4 border-b border-[#d3e3ea] bg-white px-4 lg:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <div className="grid h-9 w-9 place-items-center rounded-lg bg-[#26658c] text-sm font-semibold text-white lg:hidden">
          SI
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold text-[#011c40]">
            {current?.label ?? "Dashboard"}
          </h1>
          <p className="text-xs text-[#6b8798]">{ROLE_LABEL[peran]}</p>
        </div>
      </div>

      <details className="group relative">
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-[#f3f9fb] [&::-webkit-details-marker]:hidden">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-[#a7ebf2] text-xs font-semibold text-[#011c40]">
            {inisial(nama)}
          </span>
          <span className="hidden text-left sm:block">
            <span className="block max-w-40 truncate text-sm font-medium text-[#011c40]">
              {nama}
            </span>
            <span className="block text-xs text-[#6b8798]">{email}</span>
          </span>
          <span aria-hidden className="text-[#6b8798]">
            ▾
          </span>
        </summary>

        <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-lg border border-[#d3e3ea] bg-white py-1 shadow-lg">
          <Link
            href="/profil"
            className="block px-4 py-2 text-sm text-[#023859] hover:bg-[#f3f9fb]"
          >
            Profil Saya
          </Link>
          <div className="my-1 h-px bg-[#d3e3ea]" />
          <form action={logoutAction}>
            <button
              type="submit"
              className="block w-full px-4 py-2 text-left text-sm text-[#b42318] hover:bg-[#fdf3f2]"
            >
              Keluar
            </button>
          </form>
        </div>
      </details>
    </header>
  );
}
