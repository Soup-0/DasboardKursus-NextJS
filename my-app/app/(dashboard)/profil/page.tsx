import { redirect } from "next/navigation";
import { ChangePasswordForm } from "@/components/profile/change-password-form";
import { Card, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { ROLE_LABEL } from "@/lib/permissions";
import { requireSession } from "@/lib/session";
import { formatTanggal } from "@/lib/utils";

export const metadata = { title: "Profil Saya" };

export default async function ProfilPage() {
  const session = await requireSession();

  const akun = await prisma.akun.findUnique({
    where: { id: session.akunId },
    select: {
      nama: true,
      email: true,
      peran: true,
      createdAt: true,
      peserta: { select: { noHp: true, alamat: true } },
      instruktur: { select: { noHp: true, keahlian: true } },
    },
  });

  if (!akun) {
    redirect("/login");
  }

  const detail = akun.peserta ?? akun.instruktur;

  return (
    <div className="space-y-6">
      <p className="text-[14px] text-[#4a6478]">Data akun Anda</p>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <CardTitle>Data {ROLE_LABEL[akun.peran]}</CardTitle>
          <dl className="mt-4 space-y-3 text-[14px] text-[#010e21]">
            <div className="flex justify-between gap-4 border-b border-[#e6f0f4] pb-2.5">
              <dt className="text-[#4a6478]">Nama</dt>
              <dd className="text-right font-medium text-[#010e21]">
                {akun.nama}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#e6f0f4] pb-2.5">
              <dt className="text-[#4a6478]">Peran</dt>
              <dd className="text-right font-medium text-[#010e21]">
                {ROLE_LABEL[akun.peran]}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#e6f0f4] pb-2.5">
              <dt className="text-[#4a6478]">Email</dt>
              <dd className="text-right font-medium text-[#010e21]">
                {akun.email}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#e6f0f4] pb-2.5">
              <dt className="text-[#4a6478]">Terdaftar sejak</dt>
              <dd className="text-right font-medium text-[#010e21]">
                {formatTanggal(akun.createdAt)}
              </dd>
            </div>
            {detail && "noHp" in detail && detail.noHp ? (
              <div className="flex justify-between gap-4 border-b border-[#e6f0f4] pb-2.5">
                <dt className="text-[#4a6478]">Nomor HP</dt>
                <dd className="text-right font-medium text-[#010e21]">
                  {detail.noHp}
                </dd>
              </div>
            ) : null}
            {akun.peserta?.alamat ? (
              <div className="flex justify-between gap-4 border-b border-[#e6f0f4] pb-2.5">
                <dt className="text-[#4a6478]">Alamat</dt>
                <dd className="max-w-[60%] text-right font-medium text-[#010e21]">
                  {akun.peserta.alamat}
                </dd>
              </div>
            ) : null}
            {akun.instruktur?.keahlian ? (
              <div className="flex justify-between gap-4 border-b border-[#e6f0f4] pb-2.5">
                <dt className="text-[#4a6478]">Keahlian</dt>
                <dd className="text-right font-medium text-[#010e21]">
                  {akun.instruktur.keahlian}
                </dd>
              </div>
            ) : null}
          </dl>
        </Card>

        <Card className="p-6">
          <CardTitle>Ganti Kata Sandi</CardTitle>
          <div className="mt-4">
            <ChangePasswordForm />
          </div>
        </Card>
      </div>
    </div>
  );
}
