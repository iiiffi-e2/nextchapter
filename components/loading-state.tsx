import { Loader2 } from "lucide-react";

export function LoadingState({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
      <Loader2 className="size-8 animate-spin text-canon-blue" />
      <p className="text-sm">{label ?? "Loading…"}</p>
    </div>
  );
}
