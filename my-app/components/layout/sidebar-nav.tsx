"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/lib/permissions";
import { cn } from "@/lib/utils";

export function SidebarNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {items.map((item) => {
        if (!item.ready) {
          return (
            <span
              key={item.href}
              className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-[#8aa4b3]"
              title="Modul belum tersedia pada fondasi F1"
            >
              <span>{item.label}</span>
              <span className="rounded-full bg-[#f3f9fb] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#8aa4b3]">
                Segera
              </span>
            </span>
          );
        }

        const active =
          pathname === item.href ||
          (item.href !== "/profil" &&
            item.href !== "/admin" &&
            item.href !== "/peserta" &&
            item.href !== "/instruktur" &&
            item.href !== "/pimpinan" &&
            pathname.startsWith(`${item.href}/`));

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "block rounded-lg px-3 py-2 text-sm text-[#023859] transition-colors hover:bg-[#f3f9fb]",
              active && "bg-[#e6f3f7] font-medium text-[#011c40]",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
