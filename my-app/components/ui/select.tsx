import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  invalid?: boolean;
};

export function Select({ className, invalid, children, ...props }: SelectProps) {
  return (
    <select
      aria-invalid={invalid || undefined}
      className={cn(
        "h-[41px] w-full rounded-[6px] border border-[#7fa0b1] bg-white px-3 text-[14px] text-[#010e21] focus:border-[#26658c] focus:outline-none focus:ring-2 focus:ring-[#26658c]/20 disabled:cursor-not-allowed disabled:bg-[#f5f5f5]",
        invalid &&
          "border-[#b42318] focus:border-[#b42318] focus:ring-[#b42318]/20",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
