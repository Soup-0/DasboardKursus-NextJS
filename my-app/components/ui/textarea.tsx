import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean;
};

export function Textarea({ className, invalid, ...props }: TextareaProps) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn(
        "min-h-20 w-full rounded-[6px] border border-[#7fa0b1] bg-white px-3 py-2.5 text-[14px] text-[#010e21] placeholder:text-[#4a6478] focus:border-[#26658c] focus:outline-none focus:ring-2 focus:ring-[#26658c]/20 disabled:cursor-not-allowed disabled:bg-[#f5f5f5]",
        invalid &&
          "border-[#b42318] focus:border-[#b42318] focus:ring-[#b42318]/20",
        className,
      )}
      {...props}
    />
  );
}
