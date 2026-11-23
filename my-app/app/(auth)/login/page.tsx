import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getSession } from "@/lib/session";
import { ROLE_HOME } from "@/lib/permissions";

export const metadata = { title: "Masuk" };

export default async function LoginPage() {
  const session = await getSession();
  if (session.akunId && session.peran) {
    redirect(ROLE_HOME[session.peran]);
  }

  return (
    <AuthShell
      title="Masuk ke akun Anda"
      description="Gunakan email dan kata sandi yang terdaftar."
    >
      <LoginForm />
    </AuthShell>
  );
}
