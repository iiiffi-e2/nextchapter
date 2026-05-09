import { cn } from "@/lib/utils";

export function RestrictedPreview({
  lines = 4,
  className,
}: {
  lines?: number;
  className?: string;
}) {
  const fragments = [
    "The transmission tightens into something almost like language—",
    "a cadence that shouldn’t exist down there, in that pressure, in that dark.",
    "Someone logs the harmonic anyway. Names begin to surface.",
  ];

  return (
    <div
      className={cn(
        "relative max-w-xl rounded-xl border border-border/60 bg-card/30 p-6",
        className
      )}
    >
      <div className="space-y-2">
        {fragments.slice(0, lines).map((line, i) => (
          <p
            key={i}
            className={cn(
              "text-sm leading-relaxed text-foreground/70 transition-opacity",
              i === lines - 1 && "opacity-40 blur-[2px]"
            )}
          >
            {line}
          </p>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background via-background/80 to-transparent" />
    </div>
  );
}
