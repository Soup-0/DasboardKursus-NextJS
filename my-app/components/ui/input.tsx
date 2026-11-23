import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
};

export function Input({ className, invalid, ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(
        "h-10 w-full rounded-lg border border-[#d3e3ea] bg-white px-3 text-sm text-[#011c40] placeholder:text-[#6b8798] focus:border-[#26658c] focus:outline-none focus:ring-2 focus:ring-[#26658c]/20 disabled:cursor-not-allowed disabled:bg-[#f5f5f5]",
        invalid && "border-[#b42318] focus:border-[#b42318] focus:ring-[#b42318]/20",
        className,
      )}
      {...props}
    />
  );
}
