import Link from "next/link";
import { Lock } from "lucide-react";
import { VoteArena } from "@/app/book/vote/vote-arena";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import {
  getActiveBook,
  getActiveRound,
  getUserSubmission,
  getUserVote,
  getVotingSubmissions,
} from "@/lib/rounds";
import { createClient } from "@/lib/supabase/server";

export default async function VotePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <AppShell>
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 py-24 text-center">
          <Lock className="size-12 text-canon-amber" />
          <h1 className="font-display text-4xl tracking-tight">Voting is members-only</h1>
          <p className="text-muted-foreground">
            Join the universe to enter the Voting Arena and seal canon.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="canon" asChild>
              <Link href="/auth/signup">Join the Universe</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/auth/login">Log in</Link>
            </Button>
          </div>
        </div>
      </AppShell>
    );
  }

  const book = await getActiveBook();
  const round = book ? await getActiveRound(book.id) : null;

  if (!round || round.status !== "voting_open") {
    return (
      <AppShell>
        <div className="mx-auto max-w-3xl space-y-4 px-4 py-16">
          <h1 className="font-display text-4xl tracking-tight">Voting Arena offline</h1>
          <p className="text-muted-foreground">
            The arena only opens while voting is live for the active round.
          </p>
          <Button asChild variant="outline">
            <Link href="/book">Back to universe</Link>
          </Button>
        </div>
      </AppShell>
    );
  }

  const submissions = await getVotingSubmissions(round.id);
  const existingVote = await getUserVote(round.id, user.id);
  const ownSubmission = await getUserSubmission(round.id, user.id);

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
        <VoteArena
          submissions={submissions as never}
          existingVoteSubmissionId={existingVote?.submission_id ?? null}
          ownSubmissionId={ownSubmission?.id ?? null}
        />
      </div>
    </AppShell>
  );
}
