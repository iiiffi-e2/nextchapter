import Link from "next/link";
import { Lock } from "lucide-react";
import { SubmitChapterForm } from "@/app/book/submit/submit-form";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import {
  getActiveBook,
  getActiveRound,
  getUserSubmission,
} from "@/lib/rounds";
import { createClient } from "@/lib/supabase/server";

export default async function SubmitChapterPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <AppShell>
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 py-24 text-center">
          <Lock className="size-12 text-canon-amber" />
          <h1 className="font-display text-4xl tracking-tight">
            Membership required
          </h1>
          <p className="text-muted-foreground">
            Submit chapters, enter rounds, and shape canon alongside the universe.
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
  const existing = round ? await getUserSubmission(round.id, user.id) : null;

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
        <header className="mb-10 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-muted-foreground">
            Submission desk
          </p>
          <h1 className="font-display text-4xl tracking-tight">Submit Chapter</h1>
          <p className="text-muted-foreground">
            One chapter wins. One chapter becomes canon.
          </p>
        </header>
        <SubmitChapterForm
          round={round}
          existing={existing as never}
        />
      </div>
    </AppShell>
  );
}
