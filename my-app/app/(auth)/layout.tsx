import Image from "next/image";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-[#a7ebf2] to-[#011c40] px-4 py-10">
      <Image
        src="/images/BG-Kursus-Login-HighQuality.jpeg"
        alt=""
        fill
        sizes="100vw"
        priority
        unoptimized
        className="pointer-events-none object-cover opacity-50"
      />
      <div className="relative z-10 w-full max-w-[420px]">{children}</div>
    </main>
  );
}
