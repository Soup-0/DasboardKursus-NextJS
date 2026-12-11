import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { Alert } from "@/components/ui/alert";
import { validateResetToken } from "@/lib/password-reset";

export const metadata = { title: "Atur Ulang Kata Sandi" };

export default async function ResetSandiPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawToken = Array.isArray(params.token)
    ? (params.token[0] ?? "")
    : (params.token ?? "");

  const check = rawToken
    ? await validateResetToken(rawToken)
    : {
        valid: false as const,
        reason: "Tautan reset kata sandi tidak lengkap.",
      };

  return (
    <AuthShell
      title="Atur Ulang Kata Sandi"
      description="Buat kata sandi baru minimal 8 karakter dengan kombinasi huruf dan angka."
    >
      {check.valid ? (
        <ResetPasswordForm token={rawToken} email={check.akun.email} />
      ) : (
        <div className="space-y-4">
          <Alert variant="error">{check.reason}</Alert>
          <div className="flex flex-col gap-2 text-[13px]">
            <Link
              href="/lupa-sandi"
              className="inline-flex h-[41px] w-full items-center justify-center rounded-[6px] bg-[#26658c] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#023859]"
            >
              Minta Tautan Reset Baru
            </Link>
            <Link
              href="/login"
              className="text-center font-semibold text-[#26658c] hover:underline"
            >
              Kembali ke Masuk
            </Link>
          </div>
        </div>
      )}
    </AuthShell>
  );
}
