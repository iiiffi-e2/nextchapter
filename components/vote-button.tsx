"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function VoteButton({
  disabled,
  reason,
  onVote,
}: {
  disabled?: boolean;
  reason?: string;
  onVote: () => Promise<{ error?: string }>;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="canon"
      size="lg"
      disabled={disabled || pending}
      className="w-full sm:w-auto"
      onClick={() => {
        startTransition(async () => {
          const res = await onVote();
          if (res.error) {
            toast.error(res.error);
            return;
          }
          toast.success("Your vote has been cast. Canon will be decided when voting closes.");
        });
      }}
    >
      {pending ? "Casting…" : "Cast my vote"}
      {reason ? (
        <span className="sr-only">{reason}</span>
      ) : null}
    </Button>
  );
}
