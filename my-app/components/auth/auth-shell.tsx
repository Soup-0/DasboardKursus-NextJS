import type { ReactNode } from "react";

export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl shadow-[#011c40]/20">
      <div className="mb-6 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#26658c]">
          Sistem Informasi Kursus
        </p>
        <h1 className="text-2xl font-semibold text-[#011c40]">{title}</h1>
        {description ? (
          <p className="text-sm text-[#48697d]">{description}</p>
        ) : null}
      </div>
      {children}
      {footer ? <div className="mt-6 text-sm">{footer}</div> : null}
    </section>
  );
}
