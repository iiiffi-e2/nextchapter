"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SpeakChapterControls } from "@/components/speak-chapter-controls";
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
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Anonymous submission
            </p>
            <h3 className="font-display text-2xl tracking-tight text-foreground">
              {title}
            </h3>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            <SpeakChapterControls title={title} body={content} />
            <Button
              variant="ghost"
              size="sm"
              type="button"
              className="gap-1 text-muted-foreground"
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
