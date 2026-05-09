import { Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function CanonChapterCard({
  chapterNumber,
  title,
  teaser,
  locked,
  className,
}: {
  chapterNumber: number;
  title?: string;
  teaser?: string;
  locked?: boolean;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "overflow-hidden border-border/70 bg-card/50",
        locked && "opacity-80",
        className
      )}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {locked
              ? "Sealed canon"
              : chapterNumber === 0
                ? "Prologue"
                : `Chapter ${chapterNumber}`}
          </p>
          <CardTitle className="mt-1 text-xl">
            {locked ? "What happens next?" : title ?? "Untitled"}
          </CardTitle>
        </div>
        {locked ? (
          <Lock className="size-5 text-canon-amber" aria-label="Members only" />
        ) : null}
      </CardHeader>
      <CardContent>
        <div
          className={cn(
            "relative max-h-28 overflow-hidden rounded-md border border-border/40 bg-background/40 p-4 text-sm leading-relaxed text-muted-foreground",
            locked && "select-none"
          )}
        >
          {locked ? (
            <>
              <p className="blur-sm">{teaser ?? "—"}</p>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-background/40 to-background" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="rounded-full border border-border/80 bg-background/80 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-foreground">
                  Members only
                </span>
              </div>
            </>
          ) : (
            <p>{teaser}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
