import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function ReadingPane({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto max-w-2xl space-y-6 text-lg leading-relaxed text-foreground/90",
        className
      )}
    >
      {children}
    </div>
  );
}
