import type { BookRow, RoundRow } from "@/lib/rounds";
import { PhaseCountdown } from "@/components/phase-countdown";
import { phaseSubtitle } from "@/lib/phase-subtitle";
import { StatusBadge } from "@/components/status-badge";

export function BookHero({
  book,
  round,
}: {
  book: BookRow;
  round: RoundRow | null;
}) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-border/70 bg-gradient-to-br from-card/80 via-background/40 to-background p-8 shadow-xl sm:p-12">
      <div className="pointer-events-none absolute inset-0 opacity-40 mix-blend-screen">
        <div className="absolute -left-24 top-0 h-64 w-64 rounded-full bg-canon-violet/30 blur-3xl" />
        <div className="absolute -right-10 bottom-0 h-72 w-72 rounded-full bg-canon-blue/25 blur-3xl" />
      </div>
      <div className="relative space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
            Active universe
          </span>
          {round ? <StatusBadge status={round.status} /> : null}
        </div>
        <div className="space-y-3">
          <h1 className="font-display text-4xl leading-tight tracking-tight text-foreground sm:text-5xl">
            {book.title}
          </h1>
          <p className="max-w-3xl text-lg text-muted-foreground">{book.premise}</p>
        </div>
        <div className="flex flex-wrap gap-6 text-sm">
          <div>
            <p className="text-muted-foreground">Genre</p>
            <p className="font-medium text-foreground">{book.genre ?? "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Tone</p>
            <p className="font-medium text-foreground">{book.tone ?? "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Current chapter</p>
            <p className="font-medium text-foreground">
              {round ? `Chapter ${round.chapter_number}` : "—"}
            </p>
          </div>
        </div>
        {round ? (
          <div className="space-y-2 border-t border-border/60 pt-6">
            <p className="text-sm text-muted-foreground">{phaseSubtitle(round.status)}</p>
            <PhaseCountdown round={round} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
