import Link from "next/link";
import { Crown } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import {
  getActiveBook,
  getChapterAuthorNames,
  getLatestRound,
  getRoundSubmissionsWithAuthors,
  getVoteCounts,
} from "@/lib/rounds";
import { createClient } from "@/lib/supabase/server";

export default async function ResultsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const book = await getActiveBook();
  const latest = book ? await getLatestRound(book.id) : null;

  if (!user) {
    return (
      <AppShell>
        <div className="mx-auto max-w-3xl px-4 py-16">
          <EmptyState
            title="Results are for members"
            description="Sign in to see canonization outcomes and vote breakdowns."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button variant="canon" asChild>
                  <Link href="/auth/signup">Join the Universe</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/auth/login">Log in</Link>
                </Button>
              </div>
            }
          />
        </div>
      </AppShell>
    );
  }

  if (!book || !latest || latest.status !== "complete") {
    return (
      <AppShell>
        <div className="mx-auto max-w-3xl px-4 py-16">
          <EmptyState
            title="Results sealed until the round completes"
            description="When voting closes and canon forms, the ledger opens here."
            action={
              <Button asChild variant="outline">
                <Link href="/book">Back to universe</Link>
              </Button>
            }
          />
        </div>
      </AppShell>
    );
  }

  const submissions = await getRoundSubmissionsWithAuthors(latest.id);
  const counts = await getVoteCounts(latest.id);
  const authors = await getChapterAuthorNames(
    submissions.map((s) => s.user_id)
  );

  const ranked = [...submissions].sort((a, b) => {
    const ca = counts.get(a.id) ?? 0;
    const cb = counts.get(b.id) ?? 0;
    if (cb !== ca) return cb - ca;
    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
  });

  const winnerId = latest.winning_submission_id;
  const winner = ranked.find((s) => s.id === winnerId) ?? ranked[0];
  const totalVotes = [...counts.values()].reduce((a, b) => a + b, 0);

  const winnerAuthor = winner
    ? authors[winner.user_id]?.display_name?.trim() ||
      `@${authors[winner.user_id]?.username}`
    : null;

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-12 px-4 py-12 sm:py-16">
        <header className="space-y-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-canon-amber">
            Canon ledger
          </p>
          <h1 className="font-display text-4xl tracking-tight sm:text-5xl">
            Round {latest.chapter_number} results
          </h1>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            Canon cannot be undone. Here is how the universe voted once the arena
            closed.
          </p>
        </header>

        {winner ? (
          <Card className="border-canon-amber/40 bg-gradient-to-br from-canon-amber/10 via-background to-background">
            <CardHeader className="flex flex-row items-start gap-4">
              <Crown className="mt-1 size-8 text-canon-amber" />
              <div>
                <Badge variant="amber" className="mb-2">
                  Made canon
                </Badge>
                <CardTitle className="text-3xl">{winner.title}</CardTitle>
                <CardDescription className="text-base text-muted-foreground">
                  Canonized author:{" "}
                  <span className="text-foreground">{winnerAuthor}</span>
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Total votes recorded:{" "}
                <span className="font-semibold text-foreground">{totalVotes}</span>
              </p>
              <div className="rounded-xl border border-border/60 bg-background/40 p-5">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                  {winner.content}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : null}

        <section className="space-y-4">
          <div>
            <h2 className="font-display text-2xl tracking-tight">
              Submission leaderboard
            </h2>
            <p className="text-sm text-muted-foreground">
              Vote counts publish only after the Voting Arena closes.
            </p>
          </div>
          <div className="space-y-4">
            {ranked.map((sub, idx) => {
              const votes = counts.get(sub.id) ?? 0;
              const label =
                authors[sub.user_id]?.display_name?.trim() ||
                `@${authors[sub.user_id]?.username}`;
              const isWinner = sub.id === winnerId;

              return (
                <Card
                  key={sub.id}
                  className={
                    isWinner ? "border-canon-amber/50 bg-card/60" : "bg-card/40"
                  }
                >
                  <CardHeader className="flex flex-row items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-muted-foreground">
                        #{idx + 1}
                      </p>
                      <CardTitle className="text-xl">{sub.title}</CardTitle>
                      <CardDescription>
                        {label}{" "}
                        {isWinner ? (
                          <span className="text-canon-amber"> · Canonized</span>
                        ) : null}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-xs uppercase tracking-widest text-muted-foreground">
                        Votes
                      </p>
                      <p className="font-display text-3xl text-foreground">
                        {votes}
                      </p>
                    </div>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </section>

        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="canon" asChild>
            <Link href="/book/read">Read Canon</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/book">View next Round</Link>
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
