"use client";

import Link from "next/link";
import { SubmissionCard } from "@/components/submission-card";
import { VoteButton } from "@/components/vote-button";
import { castVoteAction } from "@/app/book/vote/actions";

type VotingSubmission = {
  id: string;
  title: string;
  content: string;
  author_note: string | null;
  created_at: string;
};

export function VoteArena({
  submissions,
  existingVoteSubmissionId,
  ownSubmissionId,
}: {
  submissions: VotingSubmission[];
  existingVoteSubmissionId: string | null;
  ownSubmissionId: string | null;
}) {
  return (
    <div className="space-y-10">
      <header className="space-y-3 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.4em] text-canon-violet">
          Voting Arena
        </p>
        <h1 className="font-display text-4xl tracking-tight sm:text-5xl">
          Read carefully.
        </h1>
        <p className="mx-auto max-w-2xl text-muted-foreground">
          Anonymous submissions. No vote counts. Your ballot decides what becomes canon.
        </p>
      </header>

      {existingVoteSubmissionId ? (
        <div className="rounded-2xl border border-canon-violet/40 bg-canon-violet/10 px-6 py-5 text-center text-sm text-foreground">
          Your vote has been cast. Canon will be decided when voting closes.
        </div>
      ) : null}

      <div className="space-y-6">
        {submissions.map((sub) => {
          const isOwn = ownSubmissionId === sub.id;
          const votedHere = existingVoteSubmissionId === sub.id;

          return (
            <SubmissionCard
              key={sub.id}
              id={sub.id}
              title={sub.title}
              content={sub.content}
              footer={
                <div className="flex flex-col gap-3 border-t border-border/60 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-muted-foreground">
                    {isOwn
                      ? "You cannot vote for your own submission."
                      : votedHere
                        ? "You selected this chapter."
                        : "One vote. No takebacks."}
                  </p>
                  <VoteButton
                    disabled={
                      Boolean(existingVoteSubmissionId) || isOwn
                    }
                    reason={isOwn ? "Own submission" : undefined}
                    onVote={() => castVoteAction(sub.id)}
                  />
                </div>
              }
            />
          );
        })}
      </div>

      {!submissions.length ? (
        <p className="text-center text-muted-foreground">
          No submissions surfaced for this round yet.
        </p>
      ) : null}

      <div className="flex justify-center">
        <Link href="/book" className="text-sm text-canon-blue hover:underline">
          Return to universe dashboard
        </Link>
      </div>
    </div>
  );
}
