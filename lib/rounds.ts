import type { User } from "@supabase/supabase-js";
import { ACTIVE_BOOK_SLUG } from "@/lib/constants";
import type { RoundStatus } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

export interface BookRow {
  id: string;
  title: string;
  slug: string;
  premise: string;
  genre: string | null;
  tone: string | null;
  status: string;
  created_at: string;
}

export interface RoundRow {
  id: string;
  book_id: string;
  chapter_number: number;
  status: RoundStatus;
  submission_opens_at: string | null;
  submission_closes_at: string | null;
  voting_opens_at: string | null;
  voting_closes_at: string | null;
  winning_submission_id: string | null;
  created_at: string;
}

export interface PublicBookStats {
  book_id: string;
  title: string;
  premise: string;
  genre: string | null;
  tone: string | null;
  slug: string;
  total_submissions: number;
  total_votes: number;
  canon_chapter_count: number;
  active_round: Pick<
    RoundRow,
    | "id"
    | "chapter_number"
    | "status"
    | "submission_opens_at"
    | "submission_closes_at"
    | "voting_opens_at"
    | "voting_closes_at"
  > | null;
}

export async function getBookPublicStats(): Promise<PublicBookStats | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_book_public_stats", {
    p_slug: ACTIVE_BOOK_SLUG,
  });
  if (error || !data) return null;
  return data as unknown as PublicBookStats;
}

export async function getActiveBook(): Promise<BookRow | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .eq("slug", ACTIVE_BOOK_SLUG)
    .maybeSingle();
  if (error || !data) return null;
  return data as BookRow;
}

export async function getActiveRound(
  bookId: string
): Promise<RoundRow | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rounds")
    .select("*")
    .eq("book_id", bookId)
    .neq("status", "complete")
    .order("chapter_number", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  return data as RoundRow;
}

export async function getLatestRound(bookId: string): Promise<RoundRow | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rounds")
    .select("*")
    .eq("book_id", bookId)
    .order("chapter_number", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  return data as RoundRow;
}

export async function getDashboardRound(bookId: string): Promise<RoundRow | null> {
  const active = await getActiveRound(bookId);
  if (active) return active;
  return getLatestRound(bookId);
}

export async function getBookRules(bookId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("book_rules")
    .select("id, rule_text, sort_order")
    .eq("book_id", bookId)
    .order("sort_order", { ascending: true });
  if (error) return [];
  return data ?? [];
}

export async function getRoundStats(roundId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_round_meta_stats", {
    p_round_id: roundId,
  });
  if (error || !data) {
    return { submissionCount: 0, voteCount: null as number | null };
  }
  const payload = data as { submission_count: number; vote_count: number | null };
  return {
    submissionCount: payload.submission_count ?? 0,
    voteCount: payload.vote_count,
  };
}

export async function getUserSubmission(roundId: string, userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("submissions")
    .select("*")
    .eq("round_id", roundId)
    .eq("user_id", userId)
    .maybeSingle();
  return data;
}

export type SubmissionDetailRow = {
  id: string;
  round_id: string;
  user_id: string;
  title: string;
  content: string;
  author_note: string | null;
  status: string;
  created_at: string;
  rounds: Pick<RoundRow, "chapter_number" | "status"> | null;
};

/** Full submission plus round chapter/status when the viewer owns the row. */
export async function getSubmissionDetailForViewer(
  submissionId: string,
  viewerUserId: string
): Promise<SubmissionDetailRow | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("submissions")
    .select(
      `
      id,
      round_id,
      user_id,
      title,
      content,
      author_note,
      status,
      created_at,
      rounds!submissions_round_id_fkey (
        chapter_number,
        status
      )
    `
    )
    .eq("id", submissionId)
    .eq("user_id", viewerUserId)
    .maybeSingle();
  return data as SubmissionDetailRow | null;
}

export async function getUserVote(roundId: string, userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("votes")
    .select("*")
    .eq("round_id", roundId)
    .eq("user_id", userId)
    .maybeSingle();
  return data;
}

export function canSubmit(
  round: RoundRow | null,
  user: User | null,
  existingSubmission: unknown | null
): boolean {
  if (!user || !round) return false;
  if (round.status !== "submission_open") return false;
  if (existingSubmission) return false;
  return true;
}

export function canVote(
  round: RoundRow | null,
  user: User | null,
  existingVote: unknown | null
): boolean {
  if (!user || !round) return false;
  if (round.status !== "voting_open") return false;
  if (existingVote) return false;
  return true;
}

export async function getCanonChapters(bookId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("chapters")
    .select(
      `
      id,
      chapter_number,
      title,
      content,
      published_at,
      author_id,
      submission_id
    `
    )
    .eq("book_id", bookId)
    .order("chapter_number", { ascending: true });
  if (error || !data) return [];
  return data;
}

export async function getChapterAuthorNames(
  authorIds: (string | null)[]
): Promise<Record<string, { display_name: string | null; username: string }>> {
  const ids = [...new Set(authorIds.filter(Boolean))] as string[];
  if (ids.length === 0) return {};
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, display_name, username")
    .in("id", ids);
  const map: Record<string, { display_name: string | null; username: string }> =
    {};
  for (const row of data ?? []) {
    map[row.id] = {
      display_name: row.display_name,
      username: row.username,
    };
  }
  return map;
}

export async function getVotingSubmissions(roundId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_voting_submissions", {
    p_round_id: roundId,
  });
  if (error) return [];
  return data ?? [];
}

export async function getRoundSubmissionsWithAuthors(roundId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("submissions")
    .select("id, title, content, user_id, status, created_at, author_note")
    .eq("round_id", roundId)
    .order("created_at", { ascending: true });
  if (error || !data) return [];
  return data;
}

export async function getVoteCounts(roundId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("votes")
    .select("submission_id")
    .eq("round_id", roundId);
  if (error || !data) return new Map<string, number>();
  const m = new Map<string, number>();
  for (const v of data) {
    m.set(v.submission_id, (m.get(v.submission_id) ?? 0) + 1);
  }
  return m;
}
