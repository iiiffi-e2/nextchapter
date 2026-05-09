"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_PHASE_COOKIE,
  adminPhaseCookiePath,
  isValidAdminPhaseSession,
  mintAdminPhaseToken,
  safeComparePlainSecrets,
} from "@/lib/admin-phase-auth";
import { completeRound } from "@/lib/complete-round";
import { ACTIVE_BOOK_SLUG } from "@/lib/constants";
import type { RoundStatus } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";

function revalidateCanonPaths() {
  revalidatePath("/admin/round-controls");
  revalidatePath("/");
  revalidatePath("/book");
  revalidatePath("/book/submit");
  revalidatePath("/book/vote");
  revalidatePath("/book/results");
  revalidatePath("/profile");
}

async function requireAdminPhaseSession() {
  const secret = process.env.ADMIN_PHASE_SECRET;
  if (!secret) {
    redirect("/admin/round-controls?err=config");
  }
  const token = (await cookies()).get(ADMIN_PHASE_COOKIE)?.value;
  if (!isValidAdminPhaseSession(token, secret)) {
    redirect("/admin/round-controls?err=forbidden");
  }
}

export async function loginAdminPhase(formData: FormData) {
  const expected = process.env.ADMIN_PHASE_SECRET;
  if (!expected) {
    redirect("/admin/round-controls?err=config");
  }
  const submitted = formData.get("secret")?.toString() ?? "";
  if (!safeComparePlainSecrets(submitted, expected)) {
    redirect("/admin/round-controls?err=bad_secret");
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_PHASE_COOKIE, mintAdminPhaseToken(expected), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 8,
    path: adminPhaseCookiePath(),
  });
  redirect("/admin/round-controls?ok=unlocked");
}

export async function logoutAdminPhase() {
  const cookieStore = await cookies();
  cookieStore.delete({
    name: ADMIN_PHASE_COOKIE,
    path: adminPhaseCookiePath(),
  });
  redirect("/admin/round-controls?ok=logged_out");
}

export async function setRoundStatusAction(formData: FormData) {
  await requireAdminPhaseSession();
  const roundId = formData.get("roundId")?.toString();
  const status = formData.get("status")?.toString() as RoundStatus | undefined;
  if (!roundId || !status) {
    redirect("/admin/round-controls?err=bad_request");
  }
  if (
    status !== "submission_open" &&
    status !== "voting_open"
  ) {
    redirect("/admin/round-controls?err=invalid_status");
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("rounds")
    .update({ status })
    .eq("id", roundId);

  if (error) {
    redirect(
      `/admin/round-controls?err=update_failed&detail=${encodeURIComponent(error.message)}`
    );
  }
  revalidateCanonPaths();
  redirect(`/admin/round-controls?ok=status&to=${encodeURIComponent(status)}`);
}

export async function completeRoundAction(formData: FormData) {
  await requireAdminPhaseSession();
  const roundId = formData.get("roundId")?.toString();
  if (!roundId) {
    redirect("/admin/round-controls?err=bad_request");
  }
  try {
    await completeRound(roundId);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    redirect(
      `/admin/round-controls?err=complete_failed&detail=${encodeURIComponent(message)}`
    );
  }
  revalidateCanonPaths();
  redirect("/admin/round-controls?ok=complete");
}
