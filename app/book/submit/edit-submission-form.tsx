"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  updateSubmissionAction,
  type SubmitChapterState,
} from "@/app/book/submit/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  MAX_CHAPTER_WORDS,
  MIN_CHAPTER_WORDS,
} from "@/lib/constants";

export type EditableSubmission = {
  id: string;
  title: string;
  content: string;
  author_note: string | null;
  created_at: string;
};

/** Remount whenever server-refreshed content changes so controlled fields reset without effects. */
function revisionKey(submission: EditableSubmission) {
  return [
    submission.id,
    submission.title,
    submission.content,
    submission.author_note ?? "",
  ].join("\u001f");
}

export function EditSubmissionForm({
  submission,
  showSubmittedMeta,
  afterSaveHref,
}: {
  submission: EditableSubmission;
  showSubmittedMeta?: boolean;
  /** When set, client navigates here after a successful save (e.g. read view). */
  afterSaveHref?: string;
}) {
  return (
    <EditSubmissionFields
      key={revisionKey(submission)}
      submission={submission}
      showSubmittedMeta={showSubmittedMeta}
      afterSaveHref={afterSaveHref}
    />
  );
}

function EditSubmissionFields({
  submission,
  showSubmittedMeta,
  afterSaveHref,
}: {
  submission: EditableSubmission;
  showSubmittedMeta?: boolean;
  afterSaveHref?: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(submission.title);
  const [content, setContent] = useState(submission.content);
  const [authorNote, setAuthorNote] = useState(submission.author_note ?? "");

  const [state, action, pending] = useActionState(
    updateSubmissionAction,
    {} satisfies SubmitChapterState
  );

  useEffect(() => {
    if (state.ok) {
      toast.success("Submission updated.");
      if (afterSaveHref) {
        router.replace(afterSaveHref);
      } else {
        router.refresh();
      }
    }
  }, [afterSaveHref, router, state.ok]);

  useEffect(() => {
    if (state.error) {
      toast.error(state.error);
    }
  }, [state.error]);

  return (
    <form action={action} className="space-y-8">
      <input type="hidden" name="submission_id" value={submission.id} />

      {showSubmittedMeta ? (
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Your submission · editing open
          </p>
          {submission.created_at ? (
            <p className="text-sm text-muted-foreground">
              First saved {new Date(submission.created_at).toLocaleString()}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor={`edit-title-${submission.id}`}>Chapter title</Label>
        <Input
          id={`edit-title-${submission.id}`}
          name="title"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Name the beat."
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor={`edit-content-${submission.id}`}>Chapter content</Label>
        <Textarea
          id={`edit-content-${submission.id}`}
          name="content"
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write the next canon chapter..."
          className="min-h-[320px]"
        />
        <p className="text-xs text-muted-foreground">
          Minimum {MIN_CHAPTER_WORDS} words · Maximum {MAX_CHAPTER_WORDS} words.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor={`edit-note-${submission.id}`}>
          Author note (optional)
        </Label>
        <Textarea
          id={`edit-note-${submission.id}`}
          name="author_note"
          value={authorNote}
          onChange={(e) => setAuthorNote(e.target.value)}
          placeholder="Private context for readers after voting closes."
          className="min-h-[100px]"
        />
      </div>

      <p className="text-xs text-canon-amber">
        You can keep editing until submissions close. After that, this chapter
        stays as entered for the voting round.
      </p>

      <Button type="submit" variant="canon" size="lg" disabled={pending}>
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
