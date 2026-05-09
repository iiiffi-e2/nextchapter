import type { RoundStatus } from "@/lib/constants";

export function phaseSubtitle(status: RoundStatus) {
  if (status === "submission_open") return "Writers are shaping the next beat.";
  if (status === "voting_open") return "The Voting Arena is live.";
  return "This round is closed — canon is set.";
}
