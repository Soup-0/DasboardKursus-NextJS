import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { getSession } from "@/lib/session";
import { ROLE_HOME } from "@/lib/permissions";

export const metadata = { title: "Registrasi Peserta" };

export default async function RegistrasiPage() {
  const session = await getSession();
  if (session.akunId && session.peran) {
    redirect(ROLE_HOME[session.peran]);
  }

  return (
    <AuthShell
      title="Registrasi Peserta"
      description="Buat akun untuk mendaftar kelas dan mengakses materi."
    >
      <RegisterForm />
    </AuthShell>
  );
}
