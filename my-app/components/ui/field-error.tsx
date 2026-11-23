import { cn } from "@/lib/utils";

export function FieldError({
  messages,
  className,
}: {
  messages?: string[];
  className?: string;
}) {
  if (!messages?.length) return null;
  return (
    <p className={cn("text-xs text-[#b42318]", className)}>{messages[0]}</p>
  );
}
