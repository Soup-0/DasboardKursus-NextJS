"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "@/app/(auth)/login/actions";
import type { AuthState } from "@/lib/validation/auth";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: AuthState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.error ? <Alert variant="error">{state.error}</Alert> : null}

      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          defaultValue={state.values?.email}
          invalid={Boolean(state.fieldErrors?.email)}
          required
        />
        <FieldError messages={state.fieldErrors?.email} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="kataSandi">Kata sandi</Label>
        <Input
          id="kataSandi"
          name="kataSandi"
          type="password"
          autoComplete="current-password"
          placeholder="Password"
          invalid={Boolean(state.fieldErrors?.kataSandi)}
          required
        />
        <FieldError messages={state.fieldErrors?.kataSandi} />
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Memproses..." : "Masuk"}
      </Button>

      <div className="space-y-2 pt-1 text-[13px] text-[#010e21]">
        <p>
          Belum punya akun?{" "}
          <Link
            href="/registrasi"
            className="font-semibold text-[#26658c] hover:underline"
          >
            Daftar sebagai Peserta
          </Link>
        </p>
        <p className="text-[12px] text-[#4a6478]">
          Lupa kata sandi?{" "}
          <Link
            href="/lupa-sandi"
            className="font-semibold text-[#26658c] hover:underline"
          >
            Atur ulang lewat email
          </Link>
        </p>
      </div>
    </form>
  );
}
