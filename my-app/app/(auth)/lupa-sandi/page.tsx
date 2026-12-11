import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { ROLE_HOME } from "@/lib/permissions";
import { getSession } from "@/lib/session";

export const metadata = { title: "Lupa Kata Sandi" };

export default async function LupaSandiPage() {
  const session = await getSession();
  if (session.akunId && session.peran) {
    redirect(ROLE_HOME[session.peran]);
  }

  return (
    <AuthShell
      title="Lupa Kata Sandi"
      description="Masukkan email akun Anda untuk menerima tautan pengaturan ulang kata sandi."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
