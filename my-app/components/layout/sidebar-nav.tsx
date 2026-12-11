"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import { ROLE_HOME, type NavItem, type Peran } from "@/lib/permissions";
import { cn } from "@/lib/utils";

export function SidebarNav({
  peran,
  items,
  onNavigate,
}: {
  peran: Peran;
  items: NavItem[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const homeHref = ROLE_HOME[peran];

  return (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto" aria-label="Navigasi utama">
      {items.map((item, index) => {
        const active =
          pathname === item.href ||
          (item.href !== homeHref && pathname.startsWith(`${item.href}/`));

        return (
          <Fragment key={item.href}>
            {item.section ? (
              <p
                className={cn(
                  "px-1 text-[11px] font-semibold uppercase tracking-wide text-[#54acbf]",
                  index === 0 ? "mb-0.5 mt-4" : "mb-0.5 mt-3",
                )}
              >
                {item.section}
              </p>
            ) : null}

            {!item.ready ? (
              <span
                className="flex items-center justify-between gap-2 rounded-[6px] px-3 py-[10px] text-[14px] font-normal text-white/65"
                title="Modul belum tersedia pada fondasi F1"
              >
                <span className="truncate">{item.label}</span>
                <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#a7ebf2]">
                  Segera
                </span>
              </span>
            ) : (
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block rounded-[6px] px-3 py-[10px] text-[14px] transition-colors",
                  active
                    ? "bg-[#f3f9fb] font-semibold text-[#010e21]"
                    : "font-normal text-white hover:bg-white/10",
                )}
              >
                {item.label}
              </Link>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
