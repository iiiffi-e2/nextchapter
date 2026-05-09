import Link from "next/link";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { BookHero } from "@/components/book-hero";
import { RestrictedPreview } from "@/components/restricted-preview";
import { RoundStats } from "@/components/round-stats";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getActiveBook,
  getDashboardRound,
  getBookPublicStats,
  getRoundStats,
} from "@/lib/rounds";

export default async function HomePage() {
  const stats = await getBookPublicStats();
  const book = await getActiveBook();
  const round = book ? await getDashboardRound(book.id) : null;
  const roundStats = round
    ? await getRoundStats(round.id)
    : { submissionCount: 0, voteCount: null as number | null };

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-24 px-4 py-16 sm:py-24">
        <section className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-8">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-canon-violet">
              Canon
            </p>
            <h1 className="font-display text-5xl leading-[1.05] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
              The book writes itself.
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground sm:text-xl">
              Submit chapters. Vote on what happens next. The winning chapter
              becomes canon.
            </p>
            <p className="max-w-xl text-sm italic text-muted-foreground/90">
              The book writes itself. The people decide what becomes canon.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button variant="canon" size="xl" asChild>
                <Link href="/auth/signup" className="gap-2">
                  Enter the Universe
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button variant="outline" size="xl" asChild>
                <Link href="/book/submit">Start Writing</Link>
              </Button>
            </div>
          </div>
          <Card className="border-border/70 bg-card/50 shadow-2xl backdrop-blur-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Sparkles className="size-5 text-canon-amber" />
                How it works
              </CardTitle>
              <CardDescription className="text-base">
                One active universe. One chapter at a time. Pure community
                gravity.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <div className="flex gap-3 rounded-lg border border-border/60 bg-background/40 p-4">
                <span className="font-mono text-canon-blue">01</span>
                <div>
                  <p className="font-medium text-foreground">Read the canon</p>
                  <p>Members enter the official timeline—everything published so far.</p>
                </div>
              </div>
              <div className="flex gap-3 rounded-lg border border-border/60 bg-background/40 p-4">
                <span className="font-mono text-canon-violet">02</span>
                <div>
                  <p className="font-medium text-foreground">Submit the next chapter</p>
                  <p>One submission per round. Anonymous when voting begins.</p>
                </div>
              </div>
              <div className="flex gap-3 rounded-lg border border-border/60 bg-background/40 p-4">
                <span className="font-mono text-canon-amber">03</span>
                <div>
                  <p className="font-medium text-foreground">Vote anonymously</p>
                  <p>The Voting Arena opens. No counts. No authors. One vote.</p>
                </div>
              </div>
              <div className="flex gap-3 rounded-lg border border-border/60 bg-background/40 p-4">
                <span className="font-mono text-foreground">04</span>
                <div>
                  <p className="font-medium text-foreground">One chapter becomes canon</p>
                  <p>Canon cannot be undone. The loop begins again.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="space-y-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-3xl tracking-tight sm:text-4xl">
                Featured active universe
              </h2>
              <p className="mt-2 max-w-2xl text-muted-foreground">
                Outsiders can feel the phenomenon. Members cross the threshold.
              </p>
            </div>
            <Button variant="ghost" asChild>
              <Link href="/book" className="gap-2 text-canon-blue">
                Open universe dashboard
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          {book && stats ? (
            <div className="space-y-8">
              <BookHero book={book} round={round} />
              <RoundStats
                roundSubmissionCount={roundStats.submissionCount}
                roundVoteCount={roundStats.voteCount}
                canonChapterCount={stats.canon_chapter_count}
              />
            </div>
          ) : (
            <p className="text-muted-foreground">
              Connect Supabase with seed data to load the active universe.
            </p>
          )}
        </section>

        <section className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/70 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              <Lock className="size-3 text-canon-amber" />
              The canon is restricted
            </div>
            <h2 className="font-display text-3xl tracking-tight sm:text-4xl">
              Members hold the timeline.
            </h2>
            <p className="text-muted-foreground">
              The canon is only readable by members of the universe.
            </p>
            <p className="text-muted-foreground">
              To read the full story, vote on what happens next, or submit
              chapters of your own, you must join Canon.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button variant="canon" asChild>
                <Link href="/auth/signup">Join the Universe</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/auth/login">Unlock the Canon</Link>
              </Button>
            </div>
          </div>
          <RestrictedPreview />
        </section>

        <section className="rounded-3xl border border-border/70 bg-gradient-to-br from-card/60 via-background/30 to-background px-8 py-14 text-center sm:px-16">
          <h2 className="font-display text-3xl tracking-tight sm:text-4xl">
            No editors. No gatekeepers.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            The people decide what happens next. Canon cannot be undone.
          </p>
        </section>

        <section className="flex flex-col items-center gap-6 pb-8 text-center">
          <h2 className="font-display text-4xl tracking-tight">
            Step inside the signal.
          </h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button variant="canon" size="xl" asChild>
              <Link href="/auth/signup">Join the Universe</Link>
            </Button>
            <Button variant="outline" size="xl" asChild>
              <Link href="/book/read">Unlock the Canon</Link>
            </Button>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
