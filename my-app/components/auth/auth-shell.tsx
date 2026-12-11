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
    <section className="w-full rounded-[12px] border border-[#d3e3ea] bg-white p-9 shadow-lg shadow-[#011c40]/15">
      <div className="mb-5 space-y-2">
        <div
          aria-hidden
          className="grid size-14 place-items-center rounded-[8px] bg-[#d3ebf0] text-[20px] font-bold text-[#023859]"
        >
          K
        </div>
        <h1 className="pt-1 text-[24px] font-semibold leading-normal text-[#010e21]">
          {title}
        </h1>
        {description ? (
          <p className="text-[13px] text-[#4a6478]">{description}</p>
        ) : null}
      </div>
      {children}
      {footer ? <div className="mt-5 text-[13px]">{footer}</div> : null}
    </section>
  );
}
