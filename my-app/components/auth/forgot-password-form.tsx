"use client";

import Link from "next/link";
import { useActionState } from "react";
import { lupaKataSandiAction } from "@/app/(auth)/lupa-sandi/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AuthState } from "@/lib/validation/auth";

const initialState: AuthState = {};

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(
    lupaKataSandiAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.error ? <Alert variant="error">{state.error}</Alert> : null}
      {state.success ? (
        <Alert variant="success">{state.success}</Alert>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="email">Email terdaftar</Label>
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

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Mengirim..." : "Kirim Tautan Reset"}
      </Button>

      <p className="pt-1 text-[13px] text-[#010e21]">
        Ingat kata sandi Anda?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#26658c] hover:underline"
        >
          Kembali ke Masuk
        </Link>
      </p>
    </form>
  );
}
