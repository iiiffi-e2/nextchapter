import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { EditSubmissionForm } from "@/app/book/submit/edit-submission-form";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ReadingPane } from "@/components/reading-pane";
import { SpeakChapterControls } from "@/components/speak-chapter-controls";
import { getSubmissionDetailForViewer } from "@/lib/rounds";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ edit?: string }>;
};

function roundFrom(
  row: NonNullable<Awaited<ReturnType<typeof getSubmissionDetailForViewer>>>
) {
  const r = row.rounds;
  return Array.isArray(r) ? r[0] : r;
}

export default async function ProfileSubmissionDetailPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const sp = await searchParams;
  const showEdit =
    sp.edit === "1" ||
    sp.edit === "true" ||
    String(sp.edit ?? "").toLowerCase() === "yes";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const row = await getSubmissionDetailForViewer(id, user.id);
  if (!row) {
    notFound();
  }

  const roundInfo = roundFrom(row);
  const chapterNumber = roundInfo?.chapter_number;
  const canEdit = roundInfo?.status === "submission_open";

  if (showEdit && !canEdit) {
    redirect(`/profile/submissions/${id}`);
  }

  const savedAt = new Date(row.created_at).toLocaleString();
  const readHref = `/profile/submissions/${id}`;
  const editHref = `/profile/submissions/${id}?edit=1`;

  return (
    <AppShell mainClassName="flex-1">
      <div className="mx-auto max-w-4xl space-y-10 px-4 py-12 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Button variant="ghost" size="sm" className="-ml-2 w-fit px-2" asChild>
            <Link href="/profile">← Back to profile</Link>
          </Button>
          {showEdit && canEdit ? (
            <Button variant="outline" size="sm" asChild>
              <Link href={readHref}>Back to reading</Link>
            </Button>
          ) : null}
        </div>

        {showEdit && canEdit ? (
          <div className="space-y-6">
            <header className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-muted-foreground">
                Edit submission
              </p>
              <h1 className="font-display text-3xl tracking-tight md:text-4xl">
                {row.title}
              </h1>
              <p className="text-sm text-muted-foreground">
                Round {chapterNumber ?? "—"} · Submissions still open
              </p>
            </header>
            <Card className="border-border/70 bg-card/40 shadow-xl">
              <CardContent className="pt-8">
                <EditSubmissionForm
                  submission={row}
                  showSubmittedMeta
                  afterSaveHref={readHref}
                />
              </CardContent>
            </Card>
          </div>
        ) : (
          <>
            <header className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-muted-foreground">
                Your submission
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Read your chapter as you entered it for the round.
              </p>
            </header>

            <section className="scroll-mt-28 rounded-3xl border border-border/70 bg-card/30 p-8 shadow-xl backdrop-blur-md sm:p-12">
              <div className="mb-8 flex flex-col gap-4 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    {chapterNumber != null
                      ? `Round ${chapterNumber}`
                      : "Writing round"}
                  </p>
                  <h2 className="font-display mt-2 text-3xl tracking-tight text-foreground sm:text-4xl">
                    {row.title}
                  </h2>
                </div>
                <div className="flex flex-col gap-3 sm:items-end">
                  <SpeakChapterControls title={row.title} body={row.content} />
                  <Badge variant={row.status === "winner" ? "amber" : "secondary"}>
                    {row.status === "winner" ? "Made canon" : row.status}
                  </Badge>
                  <p className="text-sm text-muted-foreground">Saved {savedAt}</p>
                  {canEdit ? (
                    <Button variant="outline" size="sm" asChild>
                      <Link href={editHref}>Edit chapter</Link>
                    </Button>
                  ) : null}
                </div>
              </div>

              <ReadingPane>
                <div className="whitespace-pre-wrap">{row.content}</div>
              </ReadingPane>

              {row.author_note ? (
                <div className="mt-10 rounded-xl border border-border/60 bg-muted/20 p-6">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Author note
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {row.author_note}
                  </p>
                </div>
              ) : null}

              <p className="mt-10 text-sm text-muted-foreground">
                {row.status === "winner"
                  ? "This submission became canon."
                  : canEdit
                    ? "You can revise this chapter until submissions close for this round."
                    : "Submissions are closed for this round—this chapter is read-only."}
              </p>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
