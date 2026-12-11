"use client";

import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import type { OptionItem } from "@/lib/classes";
import type { AvailableClassItem } from "@/lib/registrations";
import { formatRupiah } from "@/lib/utils";

export function AvailableClassesBrowser({
  classes,
  programs,
}: {
  classes: AvailableClassItem[];
  programs: OptionItem[];
}) {
  const [query, setQuery] = useState("");
  const [programId, setProgramId] = useState("");

  const normalized = query.trim().toLowerCase();
  const filtered = classes.filter((item) => {
    const matchesProgram = !programId || item.idProgram === programId;
    const matchesQuery =
      !normalized ||
      item.namaKelas.toLowerCase().includes(normalized) ||
      item.namaProgram.toLowerCase().includes(normalized) ||
      item.namaInstruktur.toLowerCase().includes(normalized);
    return matchesProgram && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="cariKelas">Cari kelas</Label>
          <Input
            id="cariKelas"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ketik nama kelas"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filterProgram">Program</Label>
          <Select
            id="filterProgram"
            value={programId}
            onChange={(event) => setProgramId(event.target.value)}
          >
            <option value="">Semua program</option>
            {programs.map((program) => (
              <option key={program.id} value={program.id}>
                {program.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <p className="text-[14px] text-[#4a6478]">
        Pilih kelas yang ingin Anda ikuti
      </p>

      {filtered.length === 0 ? (
        <Card className="py-10 text-center">
          <p className="text-[14px] text-[#4a6478]">
            {classes.length === 0
              ? "Belum ada kelas yang dibuka saat ini."
              : "Tidak ada kelas yang cocok dengan filter pencarian Anda."}
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => {
            const penuh = item.sisaKuota <= 0;
            return (
              <Card
                key={item.id}
                className="flex flex-col justify-between gap-4 p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex rounded-[6px] bg-[#dceef3] px-2.5 py-1 text-[11px] font-semibold text-[#023859]">
                      {item.namaProgram}
                    </span>
                    {item.sudahTerdaftar ? (
                      <StatusBadge tone="success">Terdaftar</StatusBadge>
                    ) : penuh ? (
                      <StatusBadge tone="danger">Penuh</StatusBadge>
                    ) : null}
                  </div>

                  <h2 className="text-[16px] font-semibold text-[#010e21]">
                    {item.namaKelas}
                  </h2>

                  <dl className="space-y-1 text-[13px] text-[#4a6478]">
                    <div>
                      <dt className="inline">Instruktur: </dt>
                      <dd className="inline font-medium text-[#010e21]">
                        {item.namaInstruktur}
                      </dd>
                    </div>
                    <div>
                      <dt className="inline">Jadwal: </dt>
                      <dd className="inline font-medium text-[#010e21]">
                        {item.hari}, {item.jamMulai}–{item.jamSelesai}
                      </dd>
                    </div>
                    <div>
                      <dt className="inline">Sisa kuota: </dt>
                      <dd className="inline font-medium text-[#010e21]">
                        {item.sisaKuota} dari {item.kuota}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="space-y-3 border-t border-[#e6f0f4] pt-3">
                  <p className="text-[16px] font-semibold text-[#010e21]">
                    {formatRupiah(item.biaya)}
                  </p>
                  <Link
                    href={`/peserta/kelas/${item.id}`}
                    className="inline-flex h-[38px] w-full items-center justify-center rounded-[6px] border border-[#26658c] bg-white px-4 text-[13px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb]"
                  >
                    Lihat Detail
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
