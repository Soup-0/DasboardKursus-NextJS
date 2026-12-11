import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  compact = false,
  action,
  className,
}: {
  label: string;
  value: string | number;
  compact?: boolean;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-start rounded-[10px] border border-[#d3e3ea] bg-white",
        compact ? "gap-1 p-4" : "gap-1.5 p-5",
        className,
      )}
    >
      <p
        className={cn(
          "font-normal text-[#4a6478]",
          compact ? "text-[12px]" : "text-[13px]",
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          "font-semibold leading-tight text-[#010e21]",
          compact ? "text-[26px]" : "text-[32px]",
        )}
      >
        {value}
      </p>
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  );
}
