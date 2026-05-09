"use server";

import { revalidatePath } from "next/cache";
import {
  getActiveBook,
  getActiveRound,
  getUserSubmission,
  getUserVote,
} from "@/lib/rounds";
import { createClient } from "@/lib/supabase/server";

export async function castVoteAction(submissionId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be signed in to vote." };
  }

  const book = await getActiveBook();
  if (!book) return { error: "Active universe not found." };

  const round = await getActiveRound(book.id);
  if (!round || round.status !== "voting_open") {
    return { error: "Voting is not open for this round." };
  }

  const existingVote = await getUserVote(round.id, user.id);
  if (existingVote) {
    return { error: "You already voted in this round." };
  }

  const own = await getUserSubmission(round.id, user.id);
  if (own?.id === submissionId) {
    return { error: "You cannot vote for your own submission." };
  }

  const { error } = await supabase.from("votes").insert({
    round_id: round.id,
    submission_id: submissionId,
    user_id: user.id,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/book");
  revalidatePath("/book/vote");
  revalidatePath("/profile");
  return {};
}
