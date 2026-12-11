"use client";

import { useActionState } from "react";
import { gantiKataSandiAction } from "@/app/(dashboard)/profil/actions";
import type { AuthState } from "@/lib/validation/auth";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: AuthState = {};

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(
    gantiKataSandiAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-3.5" noValidate>
      {state.error ? <Alert variant="error">{state.error}</Alert> : null}
      {state.success ? (
        <Alert variant="success">{state.success}</Alert>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="kataSandiLama">Kata sandi lama</Label>
        <Input
          id="kataSandiLama"
          name="kataSandiLama"
          type="password"
          autoComplete="current-password"
          placeholder="Password lama"
          invalid={Boolean(state.fieldErrors?.kataSandiLama)}
          required
        />
        <FieldError messages={state.fieldErrors?.kataSandiLama} />
      </div>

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
        {pending ? "Menyimpan..." : "Simpan Kata Sandi"}
      </Button>
    </form>
  );
}
