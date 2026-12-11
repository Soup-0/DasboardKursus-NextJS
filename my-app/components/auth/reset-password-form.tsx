"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resetKataSandiAction } from "@/app/(auth)/reset-sandi/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AuthState } from "@/lib/validation/auth";

const initialState: AuthState = {};

export function ResetPasswordForm({
  token,
  email,
}: {
  token: string;
  email: string;
}) {
  const [state, formAction, pending] = useActionState(
    resetKataSandiAction,
    initialState,
  );

  if (state.success) {
    return (
      <div className="space-y-4">
        <Alert variant="success">{state.success}</Alert>
        <Link
          href="/login"
          className="inline-flex h-[41px] w-full items-center justify-center rounded-[6px] bg-[#26658c] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#023859]"
        >
          Masuk Sekarang
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="token" value={token} />

      <p className="rounded-[6px] bg-[#f3f9fb] px-3 py-2 text-[12px] text-[#023859]">
        Mengatur ulang kata sandi untuk <strong>{email}</strong>
      </p>

      {state.error ? <Alert variant="error">{state.error}</Alert> : null}

      <div className="space-y-1.5">
        <Label htmlFor="kataSandiBaru">Kata sandi baru</Label>
        <Input
          id="kataSandiBaru"
          name="kataSandiBaru"
          type="password"
          autoComplete="new-password"
          placeholder="Minimal 8 karakter (huruf & angka)"
          invalid={Boolean(state.fieldErrors?.kataSandiBaru)}
          required
        />
        <FieldError messages={state.fieldErrors?.kataSandiBaru} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="konfirmasiKataSandi">Konfirmasi kata sandi baru</Label>
        <Input
          id="konfirmasiKataSandi"
          name="konfirmasiKataSandi"
          type="password"
          autoComplete="new-password"
          placeholder="Ulangi kata sandi baru"
          invalid={Boolean(state.fieldErrors?.konfirmasiKataSandi)}
          required
        />
        <FieldError messages={state.fieldErrors?.konfirmasiKataSandi} />
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
      </Button>
    </form>
  );
}
