import { cn } from "@/lib/utils";

export type BadgeTone = "info" | "success" | "warning" | "danger" | "neutral";

const toneClasses: Record<BadgeTone, string> = {
  info: "bg-[#dceef3] text-[#023859]",
  success: "bg-[#e6f6ec] text-[#18794e]",
  warning: "bg-[#fbf0d9] text-[#8a5a00]",
  danger: "bg-[#fde8e8] text-[#b42318]",
  neutral: "bg-[#eef4f7] text-[#4a6478]",
};

export function StatusBadge({
  children,
  tone = "info",
  className,
}: {
  children: string;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[12px] px-[10px] py-[4px] text-[12px] font-semibold leading-normal whitespace-nowrap",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
