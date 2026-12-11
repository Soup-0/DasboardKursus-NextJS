"use client";

import Link from "next/link";
import { useActionState } from "react";
import { daftarKelasAction } from "@/app/(dashboard)/peserta/kelas/[id]/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatRupiah } from "@/lib/utils";
import type { PendaftaranActionState } from "@/lib/validation/pendaftaran";

const initialState: PendaftaranActionState = {};

export function EnrollClassCard({
  kelasId,
  biaya,
  sisaKuota,
  sudahTerdaftar,
}: {
  kelasId: string;
  biaya: number;
  sisaKuota: number;
  sudahTerdaftar: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    daftarKelasAction,
    initialState,
  );

  const penuh = sisaKuota <= 0;

  return (
    <Card className="w-full shrink-0 space-y-4 p-6 lg:w-[340px]">
      <h2 className="text-[16px] font-semibold text-[#010e21]">
        Konfirmasi Pendaftaran
      </h2>

      <div className="space-y-1 text-[13px] text-[#4a6478]">
        <p>Biaya program: {formatRupiah(biaya)}</p>
        <p className="text-[15px] font-semibold text-[#010e21]">
          Total tagihan: {formatRupiah(biaya)}
        </p>
      </div>

      <p className="text-[12px] text-[#4a6478]">
        Setelah mendaftar, lakukan pembayaran agar pendaftaran aktif dan materi
        kelas terbuka.
      </p>

      {state.error ? <Alert variant="error">{state.error}</Alert> : null}

      {sudahTerdaftar ? (
        <div className="space-y-3">
          <Alert variant="info">Anda sudah terdaftar di kelas ini.</Alert>
          <Link
            href="/peserta/pendaftaran"
            className="inline-flex h-[41px] w-full items-center justify-center rounded-[6px] bg-[#26658c] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#023859]"
          >
            Lihat Pendaftaran Saya
          </Link>
        </div>
      ) : (
        <form action={formAction} className="space-y-2">
          <input type="hidden" name="idKelas" value={kelasId} />
          <Button
            type="submit"
            className="w-full"
            disabled={pending || penuh}
          >
            {pending
              ? "Mendaftarkan..."
              : penuh
                ? "Kuota Penuh"
                : "Daftar Kelas Ini"}
          </Button>
          <p className="text-[11px] text-[#4a6478]">
            Jika kuota penuh, tombol dinonaktifkan.
          </p>
        </form>
      )}
    </Card>
  );
}
