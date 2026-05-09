"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SubmissionCard({
  id,
  title,
  content,
  previewChars = 320,
  footer,
}: {
  id: string;
  title: string;
  content: string;
  previewChars?: number;
  footer?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const preview =
    content.length > previewChars
      ? `${content.slice(0, previewChars)}…`
      : content;

  return (
    <Card className="border-border/70 bg-card/50">
      <CardHeader className="space-y-2 pb-2">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Anonymous submission
            </p>
            <h3 className="font-display text-2xl tracking-tight text-foreground">
              {title}
            </h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            type="button"
            className="shrink-0 gap-1 text-muted-foreground"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls={`submission-body-${id}`}
          >
            {open ? "Collapse" : "Read full"}
            <ChevronDown
              className={cn("size-4 transition-transform", open && "rotate-180")}
            />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          id={`submission-body-${id}`}
          className={cn(
            "text-sm leading-relaxed text-foreground/85 transition-all",
            !open && "max-h-40 overflow-hidden"
          )}
        >
          <p className="whitespace-pre-wrap">{open ? content : preview}</p>
        </div>
        {footer}
      </CardContent>
    </Card>
  );
}
