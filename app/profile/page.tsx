import Link from "next/link";
import { redirect } from "next/navigation";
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
import { createClient } from "@/lib/supabase/server";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const [{ count: submissionsMade }, { count: chaptersWon }, { count: votesCast }] =
    await Promise.all([
      supabase
        .from("submissions")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id),
      supabase
        .from("submissions")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("status", "winner"),
      supabase
        .from("votes")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id),
    ]);

  const { data: history } = await supabase
    .from("submissions")
    .select(
      `
      id,
      title,
      status,
      created_at,
      rounds!submissions_round_id_fkey (
        chapter_number,
        status
      )
    `
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const displayName =
    profile?.display_name?.trim() || `@${profile?.username ?? "reader"}`;

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-10 px-4 py-12 sm:py-16">
        <header className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-muted-foreground">
            Profile
          </p>
          <h1 className="font-display text-4xl tracking-tight">{displayName}</h1>
          <p className="text-muted-foreground">@{profile?.username}</p>
        </header>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="bg-card/40">
            <CardHeader>
              <CardDescription>Submissions made</CardDescription>
              <CardTitle className="font-display text-3xl">
                {submissionsMade ?? 0}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-card/40">
            <CardHeader>
              <CardDescription>Chapters won</CardDescription>
              <CardTitle className="font-display text-3xl text-canon-amber">
                {chaptersWon ?? 0}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-card/40">
            <CardHeader>
              <CardDescription>Votes cast</CardDescription>
              <CardTitle className="font-display text-3xl">
                {votesCast ?? 0}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl tracking-tight">
              Submission history
            </h2>
            <Button variant="outline" size="sm" asChild>
              <Link href="/book/submit">Submit Chapter</Link>
            </Button>
          </div>

          <div className="space-y-3">
            {(history ?? []).length === 0 ? (
              <Card className="border-dashed bg-card/30">
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  No submissions yet. Step into the round.
                </CardContent>
              </Card>
            ) : (
              (history ?? []).map((row) => {
                const roundInfo = Array.isArray(row.rounds)
                  ? row.rounds[0]
                  : row.rounds;
                const chapterNumber = roundInfo?.chapter_number;

                const roundOpen =
                  roundInfo?.status === "submission_open";

                return (
                  <Card key={row.id} className="bg-card/40">
                    <CardHeader className="flex flex-row items-start justify-between gap-4">
                      <div className="min-w-0 flex-1 space-y-3">
                        <div>
                          <CardTitle className="text-xl">{row.title}</CardTitle>
                          <CardDescription>
                            Round {chapterNumber ?? "—"} ·{" "}
                            {new Date(row.created_at).toLocaleString()}
                          </CardDescription>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button variant="outline" size="sm" className="w-fit" asChild>
                            <Link href={`/profile/submissions/${row.id}`}>View</Link>
                          </Button>
                          {roundOpen ? (
                            <Button variant="secondary" size="sm" className="w-fit" asChild>
                              <Link href={`/profile/submissions/${row.id}?edit=1`}>Edit</Link>
                            </Button>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge variant={row.status === "winner" ? "amber" : "secondary"}>
                          {row.status === "winner" ? "Made canon" : row.status}
                        </Badge>
                        {row.status === "winner" ? (
                          <p className="text-xs text-canon-amber">
                            This chapter made canon.
                          </p>
                        ) : null}
                      </div>
                    </CardHeader>
                  </Card>
                );
              })
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
