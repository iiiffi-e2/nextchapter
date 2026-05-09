import { Users, Vote, BookMarked } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function RoundStats({
  roundSubmissionCount,
  roundVoteCount,
  canonChapterCount,
}: {
  roundSubmissionCount: number;
  roundVoteCount: number | null;
  canonChapterCount: number;
}) {
  const items = [
    {
      label: "Submissions this round",
      value: roundSubmissionCount,
      icon: Users,
      hint: "Writers in the current chapter cycle",
    },
    {
      label: "Votes this round",
      value: roundVoteCount === null ? "Hidden" : roundVoteCount,
      icon: Vote,
      hint:
        roundVoteCount === null
          ? "Vote tallies stay sealed during the Voting Arena"
          : "Ballots recorded when voting closed",
    },
    {
      label: "Canon chapters",
      value: canonChapterCount,
      icon: BookMarked,
      hint: "Official timeline entries",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {items.map((item) => (
        <Card key={item.label} className="border-border/70 bg-card/40">
          <CardContent className="flex items-start gap-3 p-5">
            <item.icon className="mt-1 size-5 text-canon-blue" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {item.label}
              </p>
              <p className="mt-2 font-display text-3xl text-foreground">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{item.hint}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
