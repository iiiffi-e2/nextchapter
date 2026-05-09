"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  submitChapterAction,
  type SubmitChapterState,
} from "@/app/book/submit/actions";
import { EditSubmissionForm } from "@/app/book/submit/edit-submission-form";
import { SubmissionSelfReadonly } from "@/components/submission-self-readonly";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  MAX_CHAPTER_WORDS,
  MIN_CHAPTER_WORDS,
} from "@/lib/constants";
import type { RoundRow } from "@/lib/rounds";

type SubmissionRow = {
  id: string;
  title: string;
  content: string;
  author_note: string | null;
  created_at: string;
};

export function SubmitChapterForm({
  round,
  existing,
}: {
  round: RoundRow | null;
  existing: SubmissionRow | null;
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState(
    submitChapterAction,
    {} satisfies SubmitChapterState
  );

  useEffect(() => {
    if (state.ok) {
      toast.success(
        "Submission received. It will appear anonymously during voting."
      );
      router.push("/book");
      router.refresh();
    }
  }, [router, state.ok]);

  useEffect(() => {
    if (state.error) {
      toast.error(state.error);
    }
  }, [state.error]);

  if (!round) {
    return (
      <p className="text-muted-foreground">
        No active round found for this universe.
      </p>
    );
  }

  if (round.status !== "submission_open") {
    return (
      <div className="space-y-4 rounded-2xl border border-border/70 bg-card/40 p-8">
        <h2 className="font-display text-2xl">Submissions are closed</h2>
        <p className="text-muted-foreground">
          This round is no longer accepting chapters. Head to the Voting Arena or
          results when they unlock.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link href="/book/vote">Go to Vote</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/book">Back to universe</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (existing) {
    if (round.status === "submission_open") {
      return (
        <div className="rounded-2xl border border-border/70 bg-card/40 p-8 shadow-xl">
          <EditSubmissionForm submission={existing} showSubmittedMeta />
        </div>
      );
    }

    return (
      <div className="space-y-6 rounded-2xl border border-border/70 bg-card/40 p-8">
        <SubmissionSelfReadonly
          title={existing.title}
          content={existing.content}
          author_note={existing.author_note}
          created_at={existing.created_at}
        >
          <p className="text-sm text-canon-amber">
            During voting this submission appears anonymously in the Voting Arena.
          </p>
        </SubmissionSelfReadonly>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-8 rounded-2xl border border-border/70 bg-card/40 p-8 shadow-xl">
      <div className="space-y-2">
        <h2 className="font-display text-3xl tracking-tight">Submit your chapter</h2>
        <p className="text-sm text-muted-foreground">
          Once submitted, your chapter enters the round. During voting, it will appear
          anonymously.
        </p>
        <p className="text-xs text-canon-amber">
          Minimum {MIN_CHAPTER_WORDS} words · Maximum {MAX_CHAPTER_WORDS} words.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Chapter title</Label>
        <Input id="title" name="title" required placeholder="Name the beat." />
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">Chapter content</Label>
        <Textarea
          id="content"
          name="content"
          required
          placeholder="Write the next canon chapter..."
          className="min-h-[320px]"
        />
        <WordHint />
      </div>

      <div className="space-y-2">
        <Label htmlFor="author_note">Author note (optional)</Label>
        <Textarea
          id="author_note"
          name="author_note"
          placeholder="Private context for readers after voting closes."
          className="min-h-[100px]"
        />
      </div>

      <Button type="submit" variant="canon" size="lg" disabled={pending}>
        {pending ? "Submitting…" : "Submit Chapter"}
      </Button>
    </form>
  );
}

function WordHint() {
  return (
    <p className="text-xs text-muted-foreground">
      You can revise your chapter from your profile—or here—until submissions close.
    </p>
  );
}
