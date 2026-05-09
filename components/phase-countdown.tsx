"use client";

import { useEffect, useMemo, useState } from "react";
import type { RoundRow } from "@/lib/rounds";
import type { RoundStatus } from "@/lib/constants";

function pickTargetIso(round: RoundRow): string | null {
  if (round.status === "submission_open") {
    return round.submission_closes_at;
  }
  if (round.status === "voting_open") {
    return round.voting_closes_at;
  }
  return null;
}

function formatRemaining(ms: number) {
  if (ms <= 0) return "0s";
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

export function PhaseCountdown({
  round,
  className,
}: {
  round: RoundRow;
  className?: string;
}) {
  const target = useMemo(() => pickTargetIso(round), [round]);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (round.status === "complete" || !target) {
    return (
      <p className={className}>
        <span className="text-muted-foreground">Phase timing:</span>{" "}
        <span className="font-medium text-foreground">Canon locked in.</span>
      </p>
    );
  }

  const ms = new Date(target).getTime() - now;
  const phaseLabel =
    round.status === "submission_open"
      ? "Submissions close in"
      : "Voting closes in";

  return (
    <p className={className}>
      <span className="text-muted-foreground">{phaseLabel} </span>
      <span className="font-mono text-lg font-semibold tracking-tight text-canon-blue tabular-nums">
        {formatRemaining(ms)}
      </span>
    </p>
  );
}

export function phaseSubtitle(status: RoundStatus) {
  if (status === "submission_open") return "Writers are shaping the next beat.";
  if (status === "voting_open") return "The Voting Arena is live.";
  return "This round is closed — canon is set.";
}
