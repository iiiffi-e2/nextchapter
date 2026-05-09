import type { ReactNode } from "react";
import { SpeakChapterControls } from "@/components/speak-chapter-controls";

export function SubmissionSelfReadonly({
  title,
  content,
  author_note,
  created_at,
  children,
  showHeading = true,
}: {
  title: string;
  content: string;
  author_note: string | null;
  created_at: string;
  children?: ReactNode;
  /** When false, only body and author note render (use when the title is already shown above). */
  showHeading?: boolean;
}) {
  return (
    <div className="space-y-6">
      {showHeading ? (
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Your chapter
          </p>
          <h2 className="font-display mt-1 text-3xl tracking-tight">{title}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Submitted {new Date(created_at).toLocaleString()}
          </p>
        </div>
      ) : null}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <SpeakChapterControls title={title} body={content} />
      </div>
      <div className="rounded-xl border border-border/60 bg-background/40 p-6">
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
          {content}
        </p>
      </div>
      {author_note ? (
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Author note
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{author_note}</p>
        </div>
      ) : null}
      {children}
    </div>
  );
}
