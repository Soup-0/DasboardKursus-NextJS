import { NAV_ITEMS, ROLE_LABEL, type Peran } from "@/lib/permissions";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { inisial } from "@/lib/utils";

export function Sidebar({
  peran,
  nama,
  email,
}: {
  peran: Peran;
  nama: string;
  email: string;
}) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-[#d3e3ea] bg-white lg:flex">
      <div className="flex h-[72px] items-center gap-3 border-b border-[#d3e3ea] px-5">
        <div className="grid h-9 w-9 place-items-center rounded-lg bg-[#26658c] text-sm font-semibold text-white">
          SI
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#011c40]">
            Sistem Kursus
          </p>
          <p className="text-xs text-[#6b8798]">{ROLE_LABEL[peran]}</p>
        </div>
      </div>

      <SidebarNav items={NAV_ITEMS[peran]} />

      <div className="border-t border-[#d3e3ea] p-4">
        <div className="flex items-center gap-3">
          <div className="grid h-8 w-8 place-items-center rounded-full bg-[#a7ebf2] text-xs font-semibold text-[#011c40]">
            {inisial(nama)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-[#011c40]">{nama}</p>
            <p className="truncate text-xs text-[#6b8798]">{email}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
