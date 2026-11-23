import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type AlertVariant = "error" | "success" | "info";

const variantClasses: Record<AlertVariant, string> = {
  error: "border-[#f3c7c3] bg-[#fdf3f2] text-[#912018]",
  success: "border-[#bfe3c9] bg-[#f0faf3] text-[#1e6b35]",
  info: "border-[#c9e3ef] bg-[#f3f9fb] text-[#023859]",
};

type AlertProps = HTMLAttributes<HTMLDivElement> & {
  variant?: AlertVariant;
};

export function Alert({ className, variant = "info", ...props }: AlertProps) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg border px-3 py-2 text-sm",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
