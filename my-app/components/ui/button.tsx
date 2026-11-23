import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-[#26658c] text-white hover:bg-[#023859] focus-visible:outline-[#26658c]",
  secondary:
    "border border-[#d3e3ea] bg-white text-[#011c40] hover:bg-[#f3f9fb] focus-visible:outline-[#26658c]",
  ghost:
    "bg-transparent text-[#26658c] hover:bg-[#e6f3f7] focus-visible:outline-[#26658c]",
  danger:
    "bg-[#b42318] text-white hover:bg-[#912018] focus-visible:outline-[#b42318]",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export function Button({
  className,
  variant = "primary",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
