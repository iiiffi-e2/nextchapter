"use server";

import { revalidatePath } from "next/cache";
import {
  MAX_CHAPTER_WORDS,
  MIN_CHAPTER_WORDS,
} from "@/lib/constants";
import {
  getActiveBook,
  getActiveRound,
  getUserSubmission,
} from "@/lib/rounds";
import { createClient } from "@/lib/supabase/server";
import { countWords } from "@/lib/words";

export type SubmitChapterState = {
  error?: string;
  ok?: boolean;
};

export async function updateSubmissionAction(
  _prev: SubmitChapterState,
  formData: FormData
): Promise<SubmitChapterState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in." };
  }

  const submissionId = String(formData.get("submission_id") ?? "").trim();
  if (!submissionId) {
    return { error: "Missing submission." };
  }

  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const authorNoteRaw = String(formData.get("author_note") ?? "").trim();
  const author_note = authorNoteRaw.length ? authorNoteRaw : null;

  if (!title || !content) {
    return { error: "Title and chapter content are required." };
  }

  const words = countWords(content);
  if (words < MIN_CHAPTER_WORDS || words > MAX_CHAPTER_WORDS) {
    return {
      error: `Chapter must be between ${MIN_CHAPTER_WORDS} and ${MAX_CHAPTER_WORDS} words (you have ${words}).`,
    };
  }

  const { data: row, error: loadErr } = await supabase
    .from("submissions")
    .select(
      `
      user_id,
      rounds!submissions_round_id_fkey (
        status
      )
    `
    )
    .eq("id", submissionId)
    .maybeSingle();

  if (loadErr || !row || row.user_id !== user.id) {
    return { error: loadErr?.message ?? "Submission not found." };
  }

  const roundEmbed = Array.isArray(row.rounds) ? row.rounds[0] : row.rounds;
  const roundStatus = roundEmbed?.status;
  if (roundStatus !== "submission_open") {
    return {
      error: "This round is no longer accepting edits.",
    };
  }

  const { error } = await supabase
    .from("submissions")
    .update({
      title,
      content,
      author_note,
    })
    .eq("id", submissionId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/book");
  revalidatePath("/book/submit");
  revalidatePath("/profile");
  revalidatePath(`/profile/submissions/${submissionId}`);
  return { ok: true as const };
}

export async function submitChapterAction(
  _prev: SubmitChapterState,
  formData: FormData
): Promise<SubmitChapterState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in to submit." };
  }

  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const authorNoteRaw = String(formData.get("author_note") ?? "").trim();
  const author_note = authorNoteRaw.length ? authorNoteRaw : null;

  if (!title || !content) {
    return { error: "Title and chapter content are required." };
  }

  const words = countWords(content);
  if (words < MIN_CHAPTER_WORDS || words > MAX_CHAPTER_WORDS) {
    return {
      error: `Chapter must be between ${MIN_CHAPTER_WORDS} and ${MAX_CHAPTER_WORDS} words (you have ${words}).`,
    };
  }

  const book = await getActiveBook();
  if (!book) return { error: "Active universe not found." };

  const round = await getActiveRound(book.id);
  if (!round || round.status !== "submission_open") {
    return { error: "Submissions are not open for this round." };
  }

  const existing = await getUserSubmission(round.id, user.id);
  if (existing) {
    return { error: "You already submitted for this round." };
  }

  const { error } = await supabase.from("submissions").insert({
    round_id: round.id,
    user_id: user.id,
    title,
    content,
    author_note,
    status: "submitted",
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/book");
  revalidatePath("/book/submit");
  revalidatePath("/profile");
  return { ok: true as const };
}