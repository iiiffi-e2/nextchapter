import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import type { RoundStatus } from "@/lib/constants";

const labels: Record<RoundStatus, string> = {
  submission_open: "Submission Open",
  voting_open: "Voting Open",
  complete: "Round Complete",
};

const variants: Record<
  RoundStatus,
  "signal" | "violet" | "amber" | "secondary"
> = {
  submission_open: "signal",
  voting_open: "violet",
  complete: "amber",
};

export function StatusBadge({
  status,
  children,
}: {
  status: RoundStatus;
  children?: ReactNode;
}) {
  return (
    <Badge variant={variants[status]} className="uppercase tracking-widest">
      {children ?? labels[status]}
    </Badge>
  );
}
