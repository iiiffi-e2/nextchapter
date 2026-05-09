import Link from "next/link";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ADMIN_PHASE_COOKIE,
  isValidAdminPhaseSession,
} from "@/lib/admin-phase-auth";
import { ACTIVE_BOOK_SLUG } from "@/lib/constants";
import type { RoundRow } from "@/lib/rounds";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  completeRoundAction,
  loginAdminPhase,
  logoutAdminPhase,
  setRoundStatusAction,
} from "./actions";

export const metadata: Metadata = {
  title: "Round controls",
  robots: { index: false, follow: false },
};

async function fetchBookAndRounds(): Promise<{
  bookTitle: string;
  rounds: RoundRow[];
}> {
  const admin = createAdminClient();
  const { data: book, error: bookErr } = await admin
    .from("books")
    .select("id,title")
    .eq("slug", ACTIVE_BOOK_SLUG)
    .maybeSingle();
  if (bookErr || !book) {
    return { bookTitle: ACTIVE_BOOK_SLUG, rounds: [] };
  }
  const { data: rounds, error: rErr } = await admin
    .from("rounds")
    .select("*")
    .eq("book_id", book.id)
    .order("chapter_number", { ascending: true });
  if (rErr || !rounds?.length) {
    return { bookTitle: book.title, rounds: [] };
  }
  return { bookTitle: book.title, rounds: rounds as RoundRow[] };
}

function Flash({
  ok,
  err,
  detail,
  statusTo,
}: {
  ok: string | null;
  err: string | null;
  detail: string | null;
  statusTo: string | null;
}) {
  const errCopy: Record<string, string> = {
    bad_secret: "That secret did not match ADMIN_PHASE_SECRET.",
    forbidden: "Session expired — unlock again.",
    config: "Set ADMIN_PHASE_SECRET in your environment (.env.local).",
    bad_request: "Missing round or status.",
    invalid_status: "Unsupported status.",
    update_failed: "Database update failed.",
    complete_failed: "Could not complete the round.",
  };
  const okCopy: Record<string, string> = {
    unlocked: "Unlocked. Phase controls are shown below.",
    logged_out: "Logged out.",
    status: "Round status updated.",
    complete: "Round completed — winner canonized.",
  };

  if (err) {
    const label = errCopy[err] ?? err;
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive-foreground">
        <p className="font-medium">{label}</p>
        {detail ? (
          <p className="mt-1 font-mono text-xs opacity-90">{detail}</p>
        ) : null}
      </div>
    );
  }
  if (ok) {
    const message =
      ok === "status" && statusTo
        ? `Round moved to "${statusTo.replace(/_/g, " ")}".`
        : okCopy[ok];
    if (!message) return null;
    return (
      <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
        {message}
      </div>
    );
  }
  return null;
}

export default async function AdminRoundControlsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; err?: string; detail?: string; to?: string }>;
}) {
  const sp = await searchParams;
  const secretConfigured = Boolean(process.env.ADMIN_PHASE_SECRET);
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_PHASE_COOKIE)?.value;
  const unlocked =
    secretConfigured &&
    isValidAdminPhaseSession(token, process.env.ADMIN_PHASE_SECRET!);

  const flash = (
    <Flash
      ok={sp.ok ?? null}
      err={sp.err ?? null}
      detail={sp.detail ?? null}
      statusTo={sp.to ?? null}
    />
  );

  if (!secretConfigured) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <Card>
          <CardHeader>
            <CardTitle>Round controls disabled</CardTitle>
            <CardDescription>
              Add <code className="text-foreground">ADMIN_PHASE_SECRET</code>{" "}
              to{" "}
              <code className="text-foreground">.env.local</code> (you can reuse{" "}
              <code className="text-foreground">CRON_SECRET</code> for local testing),
              restart <code className="text-foreground">npm run dev</code>, then reload
              this page.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        {flash}
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Unlock round controls</CardTitle>
            <CardDescription>
              Temporary admin UI for advancing phases locally. Never ship this route
              without a strong secret and HTTPS.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={loginAdminPhase} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="secret">ADMIN_PHASE_SECRET</Label>
                <Input
                  id="secret"
                  name="secret"
                  type="password"
                  autoComplete="off"
                  required
                  placeholder="Paste secret from .env.local"
                />
              </div>
              <Button type="submit">Unlock</Button>
            </form>
          </CardContent>
        </Card>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          <Link href="/" className="underline-offset-4 hover:underline">
            Back to Canon
          </Link>
        </p>
      </div>
    );
  }

  const { bookTitle, rounds } = await fetchBookAndRounds();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Dev tool
          </p>
          <h1 className="font-display text-3xl font-normal tracking-tight">
            Round phase controls
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {bookTitle} · slug <code className="text-foreground">{ACTIVE_BOOK_SLUG}</code>
          </p>
        </div>
        <form action={logoutAdminPhase}>
          <Button type="submit" variant="outline" size="sm">
            Lock session
          </Button>
        </form>
      </div>

      {flash}

      {rounds.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-sm text-muted-foreground">
            No rounds found for this book. Run the Supabase migration seed.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-4">
          {rounds.map((r) => (
            <li key={r.id}>
              <Card>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0 pb-2">
                  <div>
                    <CardTitle className="text-lg">
                      Chapter {r.chapter_number}
                    </CardTitle>
                    <CardDescription className="font-mono text-xs">
                      {r.id}
                    </CardDescription>
                  </div>
                  <StatusBadge status={r.status} />
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2 border-t border-border/60 pt-4">
                  <form action={setRoundStatusAction}>
                    <input type="hidden" name="roundId" value={r.id} />
                    <input type="hidden" name="status" value="submission_open" />
                    <Button
                      type="submit"
                      variant="secondary"
                      size="sm"
                      disabled={
                        r.status === "submission_open" || r.status === "complete"
                      }
                    >
                      Open submissions
                    </Button>
                  </form>
                  <form action={setRoundStatusAction}>
                    <input type="hidden" name="roundId" value={r.id} />
                    <input type="hidden" name="status" value="voting_open" />
                    <Button
                      type="submit"
                      variant="secondary"
                      size="sm"
                      disabled={r.status === "voting_open" || r.status === "complete"}
                    >
                      Open voting
                    </Button>
                  </form>
                  <form action={completeRoundAction}>
                    <input type="hidden" name="roundId" value={r.id} />
                    <Button
                      type="submit"
                      variant="canon"
                      size="sm"
                      disabled={r.status !== "voting_open"}
                    >
                      Complete round (canonize)
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <p className="text-center text-sm text-muted-foreground">
        <Link href="/book" className="underline-offset-4 hover:underline">
          Open book dashboard
        </Link>
      </p>
    </div>
  );
}
