"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { logoutAction } from "@/app/(dashboard)/actions";
import { getPageTitle, type Peran } from "@/lib/permissions";

export function AppHeader({
  peran,
  nama,
  onOpenMenu,
}: {
  peran: Peran;
  nama: string;
  onOpenMenu: () => void;
}) {
  const pathname = usePathname();
  const title = getPageTitle(peran, pathname);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 flex h-[92px] items-center justify-between gap-4 border-b border-[#d3e3ea] bg-white px-6 lg:px-10">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Buka menu navigasi"
          className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-[6px] border border-[#d3e3ea] text-[#023859] hover:bg-[#f3f9fb] lg:hidden"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3 5H17M3 10H17M3 15H17"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <h1 className="truncate text-[18px] font-semibold leading-normal text-[#010e21] sm:text-[24px]">
          {title}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        <button
          type="button"
          aria-label="Pesan (segera)"
          title="Pesan belum tersedia"
          className="hidden size-9 cursor-default place-items-center rounded-[6px] opacity-85 transition-colors hover:bg-[#f3f9fb] sm:grid"
        >
          <Image src="/icons/chat.svg" alt="" width={24} height={24} />
        </button>

        <button
          type="button"
          aria-label="Notifikasi (segera)"
          title="Notifikasi belum tersedia"
          className="hidden size-9 cursor-default place-items-center rounded-[6px] opacity-85 transition-colors hover:bg-[#f3f9fb] sm:grid"
        >
          <Image src="/icons/bell.svg" alt="" width={24} height={24} />
        </button>

        <div aria-hidden className="hidden h-8 w-px bg-[#d3e3ea] sm:block" />

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="flex cursor-pointer items-center gap-3 rounded-[8px] px-1.5 py-1 transition-colors hover:bg-[#f3f9fb]"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[#54acbf] bg-[#f3f9fb]">
              <Image src="/icons/user.svg" alt="" width={24} height={24} />
            </span>
            <span className="hidden max-w-44 truncate text-[14px] font-semibold text-[#010e21] sm:block">
              {nama}
            </span>
            <Image
              src="/icons/chevron-down.svg"
              alt=""
              width={20}
              height={20}
              className="shrink-0"
            />
          </button>

          {menuOpen ? (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-[200px] overflow-hidden rounded-[8px] border border-[#d3e3ea] bg-white py-1 shadow-lg"
            >
              <Link
                href="/profil"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-2.5 text-[14px] text-[#010e21] transition-colors hover:bg-[#f3f9fb]"
              >
                Profil Saya
              </Link>
              <div className="my-0.5 h-px bg-[#d3e3ea]" />
              <form action={logoutAction}>
                <button
                  type="submit"
                  role="menuitem"
                  className="block w-full cursor-pointer px-4 py-2.5 text-left text-[14px] text-[#b42318] transition-colors hover:bg-[#fdf3f2]"
                >
                  Keluar
                </button>
              </form>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
