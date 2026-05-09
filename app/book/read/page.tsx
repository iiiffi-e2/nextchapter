import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { AuthGate } from "@/components/auth-gate";
import { CanonChapterCard } from "@/components/canon-chapter-card";
import { ReadingPane } from "@/components/reading-pane";
import { SpeakChapterControls } from "@/components/speak-chapter-controls";
import { Button } from "@/components/ui/button";
import {
  getActiveBook,
  getCanonChapters,
  getChapterAuthorNames,
} from "@/lib/rounds";
import { createClient } from "@/lib/supabase/server";

export default async function ReadCanonPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const book = await getActiveBook();
  const chapters = book ? await getCanonChapters(book.id) : [];

  const authors = await getChapterAuthorNames(chapters.map((c) => c.author_id));

  const lockFallback = (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-16">
      <div className="mx-auto max-w-3xl space-y-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-canon-violet">
          Restricted canon access
        </p>
        <h1 className="font-display text-4xl tracking-tight sm:text-5xl">
          {book?.title ?? "The active universe"}
        </h1>
        <p className="text-muted-foreground">
          {chapters.length} published canon{" "}
          {chapters.length === 1 ? "entry" : "entries"} wait behind the membrane.
        </p>
        <p className="text-sm text-muted-foreground">
          The reader opens for members only. No spoilers for spectators.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Button variant="canon" size="lg" asChild>
            <Link href="/auth/signup">Join the Universe</Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href="/auth/login">Unlock the Canon</Link>
          </Button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: Math.max(chapters.length, 3) }).map((_, idx) => (
          <CanonChapterCard
            key={idx}
            chapterNumber={idx}
            locked
            teaser="Patterns emerge from static—almost language, almost grief, almost warning."
          />
        ))}
      </div>
    </div>
  );

  return (
    <AppShell mainClassName="flex-1">
      <AuthGate
        signedIn={Boolean(user)}
        fallback={lockFallback}
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <header className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-muted-foreground">
              Immersive reader
            </p>
            <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
              {book?.title}
            </h1>
            <p className="mt-4 text-muted-foreground">
              Read carefully. Canon cannot be undone.
            </p>
          </header>

          <div className="mx-auto flex max-w-4xl flex-col gap-16">
            {chapters.map((ch) => {
              const author = ch.author_id ? authors[ch.author_id] : null;
              const label =
                author?.display_name?.trim() ||
                (author?.username ? `@${author.username}` : null);
              const published = new Date(ch.published_at).toLocaleDateString(
                undefined,
                { year: "numeric", month: "short", day: "numeric" }
              );

              return (
                <section
                  key={ch.id}
                  id={`chapter-${ch.chapter_number}`}
                  className="scroll-mt-28 rounded-3xl border border-border/70 bg-card/30 p-8 shadow-xl backdrop-blur-md sm:p-12"
                >
                  <div className="mb-8 flex flex-col gap-2 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                        {ch.chapter_number === 0
                          ? "Prologue"
                          : `Chapter ${ch.chapter_number}`}
                      </p>
                      <h2 className="font-display text-3xl tracking-tight text-foreground sm:text-4xl">
                        {ch.title}
                      </h2>
                    </div>
                    <div className="flex flex-col items-stretch gap-3 sm:items-end">
                      <SpeakChapterControls title={ch.title} body={ch.content} />
                      <div className="text-sm text-muted-foreground sm:text-right">
                        <p>{label ?? "Canon seed"}</p>
                        <p>{published}</p>
                      </div>
                    </div>
                  </div>
                  <ReadingPane>
                    <div className="whitespace-pre-wrap">{ch.content}</div>
                  </ReadingPane>
                </section>
              );
            })}
          </div>
        </div>
      </AuthGate>
    </AppShell>
  );
}
