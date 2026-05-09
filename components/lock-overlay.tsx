import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

export function LockOverlay({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden rounded-2xl", className)}>
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-background/70 backdrop-blur-md">
        <Lock className="size-10 text-canon-amber" />
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
          Restricted canon access
        </p>
      </div>
      {children}
    </div>
  );
}
