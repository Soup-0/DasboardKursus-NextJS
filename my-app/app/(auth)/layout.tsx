import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#a7ebf2_0%,#54acbf_35%,#26658c_70%,#011c40_100%)] px-4 py-10">
      <div className="w-full max-w-md">
        {children}
        <p className="mt-6 text-center text-xs text-white/80">
          Course Center Management System
        </p>
      </div>
    </main>
  );
}
