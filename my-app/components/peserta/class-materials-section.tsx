import Link from "next/link";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import type { PesertaClassMaterialsAccess } from "@/lib/materials";
import { formatTanggalSingkat } from "@/lib/utils";
import { getMateriBadgeLabel } from "@/lib/validation/materi";

type ClassMaterialsSectionProps = {
  access: PesertaClassMaterialsAccess;
};

export function ClassMaterialsSection({ access }: ClassMaterialsSectionProps) {
  return (
    <section
      id="materi"
      aria-label="Materi Kelas"
      className="space-y-4 pt-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-[18px] font-semibold text-[#010e21]">
            Materi Kelas
          </h3>
          <p className="text-[13px] text-[#4a6478]">
            Daftar pertemuan dan bahan ajar yang dibagikan oleh Instruktur
          </p>
        </div>
        {access.allowed ? (
          <StatusBadge tone="success">Akses Terbuka</StatusBadge>
        ) : (
          <StatusBadge tone="warning">Terkunci</StatusBadge>
        )}
      </div>

      {!access.allowed ? (
        <Card className="space-y-3">
          <p className="text-[14px] font-medium text-[#010e21]">
            Materi Kelas Belum Dapat Diakses
          </p>
          <p className="text-[13px] text-[#4a6478]">{access.reason}</p>
          {access.terdaftar ? (
            <div>
              <Link
                href="/peserta/pembayaran"
                className="inline-flex h-[38px] items-center justify-center rounded-[6px] bg-[#26658c] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#023859]"
              >
                Ke Halaman Pembayaran
              </Link>
            </div>
          ) : null}
        </Card>
      ) : access.pertemuan.length === 0 ? (
        <Card className="space-y-1.5">
          <p className="text-[14px] font-medium text-[#010e21]">
            Belum ada materi yang diunggah
          </p>
          <p className="text-[13px] text-[#4a6478]">
            Instruktur belum menambahkan pertemuan atau materi pada kelas ini.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {access.pertemuan.map((pert) => (
            <div
              key={pert.id}
              className="space-y-2.5 rounded-[10px] border border-[#d3e3ea] bg-white p-5"
            >
              <h4 className="text-[15px] font-semibold text-[#010e21]">
                Pertemuan {pert.nomorPertemuan} · {pert.judulPertemuan}
              </h4>

              {pert.materi.length === 0 ? (
                <p className="rounded-[6px] bg-[#f3f9fb] px-3 py-2.5 text-[12px] text-[#4a6478]">
                  Belum ada file atau tautan pada pertemuan ini.
                </p>
              ) : (
                <div className="space-y-2">
                  {pert.materi.map((item) => {
                    const badgeLabel = getMateriBadgeLabel(
                      item.jenisMateri,
                      item.lokasiMateri,
                    );
                    const href =
                      item.jenisMateri === "FILE"
                        ? `/api/uploads/${item.lokasiMateri}`
                        : item.lokasiMateri;

                    return (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center gap-3 rounded-[6px] bg-[#f3f9fb] px-3.5 py-2.5"
                      >
                        <p className="min-w-[180px] flex-1 text-[13px] font-medium text-[#010e21]">
                          {item.judulMateri}
                        </p>
                        <StatusBadge tone="info">{badgeLabel}</StatusBadge>
                        <span className="text-[12px] whitespace-nowrap text-[#4a6478]">
                          {formatTanggalSingkat(item.tanggalUnggah)}
                        </span>
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center rounded-[6px] bg-[#26658c] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#023859]"
                        >
                          {item.jenisMateri === "FILE"
                            ? "Buka / Unduh"
                            : "Buka Tautan"}
                        </a>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
