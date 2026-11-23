"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/app/(auth)/registrasi/actions";
import type { AuthState } from "@/lib/validation/auth";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialState: AuthState = {};

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(
    registerAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.error ? <Alert variant="error">{state.error}</Alert> : null}

      <div className="space-y-1.5">
        <Label htmlFor="nama">Nama lengkap</Label>
        <Input
          id="nama"
          name="nama"
          autoComplete="name"
          placeholder="Nama lengkap"
          defaultValue={state.values?.nama}
          invalid={Boolean(state.fieldErrors?.nama)}
          required
        />
        <FieldError messages={state.fieldErrors?.nama} />
      </div>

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

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="noHp">Nomor HP</Label>
          <Input
            id="noHp"
            name="noHp"
            type="tel"
            autoComplete="tel"
            placeholder="08xxxxxxxxxx"
            defaultValue={state.values?.noHp}
            invalid={Boolean(state.fieldErrors?.noHp)}
          />
          <FieldError messages={state.fieldErrors?.noHp} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="alamat">Alamat</Label>
        <Textarea
          id="alamat"
          name="alamat"
          autoComplete="street-address"
          placeholder="Alamat tempat tinggal"
          defaultValue={state.values?.alamat}
          invalid={Boolean(state.fieldErrors?.alamat)}
        />
        <FieldError messages={state.fieldErrors?.alamat} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="kataSandi">Kata sandi</Label>
        <Input
          id="kataSandi"
          name="kataSandi"
          type="password"
          autoComplete="new-password"
          placeholder="Minimal 8 karakter"
          invalid={Boolean(state.fieldErrors?.kataSandi)}
          required
        />
        <FieldError messages={state.fieldErrors?.kataSandi} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="konfirmasiKataSandi">Konfirmasi kata sandi</Label>
        <Input
          id="konfirmasiKataSandi"
          name="konfirmasiKataSandi"
          type="password"
          autoComplete="new-password"
          placeholder="Ulangi kata sandi"
          invalid={Boolean(state.fieldErrors?.konfirmasiKataSandi)}
          required
        />
        <FieldError messages={state.fieldErrors?.konfirmasiKataSandi} />
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Memproses..." : "Daftar sebagai peserta"}
      </Button>

      <p className="text-center text-sm text-[#48697d]">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-medium text-[#26658c]">
          Masuk
        </Link>
      </p>
    </form>
  );
}
