import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { BookHero } from "@/components/book-hero";
import { CanonChapterCard } from "@/components/canon-chapter-card";
import { PhaseCountdown } from "@/components/phase-countdown";
import { phaseSubtitle } from "@/lib/phase-subtitle";
import { RoundStats } from "@/components/round-stats";
import { RuleList } from "@/components/rule-list";
import { Button } from "@/components/ui/button";
import {
  getActiveBook,
  getBookPublicStats,
  getBookRules,
  getDashboardRound,
  getRoundStats,
} from "@/lib/rounds";
import { createClient } from "@/lib/supabase/server";

export default async function BookDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const book = await getActiveBook();
  const stats = await getBookPublicStats();
  const round = book ? await getDashboardRound(book.id) : null;
  const rules = book ? await getBookRules(book.id) : [];
  const roundStats = round
    ? await getRoundStats(round.id)
    : { submissionCount: 0, voteCount: null as number | null };

  const chapterMeta =
    user && book
      ? await supabase
          .from("chapters")
          .select("chapter_number,title")
          .eq("book_id", book.id)
          .order("chapter_number", { ascending: true })
          .then((res) => res.data ?? [])
      : [];

  if (!book || !stats) {
    return (
      <AppShell>
        <div className="mx-auto max-w-3xl px-4 py-24 text-muted-foreground">
          Configure Supabase and run the migration seed to load the active universe.
        </div>
      </AppShell>
    );
  }

  let primaryCta: { href: string; label: string } | null = null;
  if (round?.status === "submission_open") {
    primaryCta = { href: "/book/submit", label: "Submit Chapter" };
  } else if (round?.status === "voting_open") {
    primaryCta = { href: "/book/vote", label: "Vote Now" };
  } else if (round?.status === "complete") {
    primaryCta = { href: "/book/results", label: "View Results" };
  }

  const canonCount = stats.canon_chapter_count;

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:py-16">
        <BookHero book={book} round={round} />

        <div className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card/40 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Round pulse
            </p>
            <p className="mt-2 text-lg text-foreground">
              {round ? phaseSubtitle(round.status) : "Waiting on the next beat."}
            </p>
            {round ? <PhaseCountdown round={round} className="mt-3" /> : null}
          </div>
          {primaryCta ? (
            <Button variant="canon" size="lg" asChild className="sm:shrink-0">
              <Link href={primaryCta.href} className="gap-2">
                {primaryCta.label}
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          ) : null}
        </div>

        <RoundStats
          roundSubmissionCount={roundStats.submissionCount}
          roundVoteCount={roundStats.voteCount}
          canonChapterCount={canonCount}
        />

        <section className="space-y-6">
          <div>
            <h2 className="font-display text-3xl tracking-tight">Immutable rules</h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Structure holds. The community still decides what becomes canon.
            </p>
          </div>
          <RuleList rules={rules} />
        </section>

        <section className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-3xl tracking-tight">Canon timeline</h2>
              <p className="mt-2 text-muted-foreground">
                {user
                  ? "Peek at the spine—full text lives in the reader."
                  : "Chapter titles stay opaque until you join."}
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/book/read">Open reader</Link>
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {user
              ? chapterMeta.map((ch) => (
                  <CanonChapterCard
                    key={ch.chapter_number}
                    chapterNumber={ch.chapter_number}
                    title={ch.title}
                    teaser="Open the reader for the full canon chapter."
                    locked={false}
                  />
                ))
              : Array.from({ length: Math.max(canonCount, 3) }).map((_, idx) => (
                  <CanonChapterCard
                    key={idx}
                    chapterNumber={idx}
                    title={undefined}
                    teaser="Static curls beneath the waveform—something almost familiar, almost wrong."
                    locked
                  />
                ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
