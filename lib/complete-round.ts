import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Canonizes the winning submission for a round.
 * Tie-break: highest vote count, then earliest submission (created_at).
 * If there are zero votes, the earliest submission wins.
 *
 * TODO: Runoff voting for ties with equal timestamps / richer tie logic.
 */
export async function completeRound(roundId: string) {
  const admin = createAdminClient();

  const { data: round, error: roundErr } = await admin
    .from("rounds")
    .select("*")
    .eq("id", roundId)
    .single();

  if (roundErr || !round) {
    throw roundErr ?? new Error("Round not found");
  }

  if (round.status !== "voting_open") {
    throw new Error("Round must be in voting_open to complete");
  }

  const { data: submissions, error: subErr } = await admin
    .from("submissions")
    .select("id, created_at, user_id, title, content")
    .eq("round_id", roundId)
    .order("created_at", { ascending: true });

  if (subErr) throw subErr;
  if (!submissions?.length) {
    throw new Error("No submissions to canonize");
  }

  const { data: votes, error: voteErr } = await admin
    .from("votes")
    .select("submission_id")
    .eq("round_id", roundId);

  if (voteErr) throw voteErr;

  const counts = new Map<string, number>();
  for (const v of votes ?? []) {
    counts.set(v.submission_id, (counts.get(v.submission_id) ?? 0) + 1);
  }

  const ranked = [...submissions].sort((a, b) => {
    const ca = counts.get(a.id) ?? 0;
    const cb = counts.get(b.id) ?? 0;
    if (cb !== ca) return cb - ca;
    return (
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
  });

  const winner = ranked[0]!;

  const loserIds = submissions.filter((s) => s.id !== winner.id).map((s) => s.id);

  if (loserIds.length) {
    await admin
      .from("submissions")
      .update({ status: "archived" })
      .in("id", loserIds);
  }

  await admin
    .from("submissions")
    .update({ status: "winner" })
    .eq("id", winner.id);

  const { error: chapterErr } = await admin.from("chapters").insert({
    book_id: round.book_id,
    round_id: round.id,
    chapter_number: round.chapter_number,
    title: winner.title,
    content: winner.content,
    author_id: winner.user_id,
    submission_id: winner.id,
  });

  if (chapterErr) throw chapterErr;

  const { error: updateRoundErr } = await admin
    .from("rounds")
    .update({
      status: "complete",
      winning_submission_id: winner.id,
    })
    .eq("id", roundId);

  if (updateRoundErr) throw updateRoundErr;

  return {
    winnerSubmissionId: winner.id,
    chapterNumber: round.chapter_number as number,
  };
}
