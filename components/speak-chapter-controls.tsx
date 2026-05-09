"use client";

import { Square, Volume2 } from "lucide-react";
import { useWebSpeech } from "@/hooks/use-web-speech";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function buildSpokenChapterText(title: string, body: string) {
  const t = title.trim();
  const b = body.trim();
  if (!t) return b;
  if (!b) return t;
  return `${t}. ${b}`;
}

export function SpeakChapterControls({
  title,
  body,
  className,
  size = "sm",
}: {
  title: string;
  body: string;
  className?: string;
  size?: "sm" | "default";
}) {
  const { supported, speaking, speak, stop } = useWebSpeech();
  const text = buildSpokenChapterText(title, body);

  const onPress = () => {
    if (speaking) {
      stop();
      return;
    }
    speak(text);
  };

  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      className={cn("shrink-0 gap-2", className)}
      disabled={!supported || !text}
      title={
        !supported
          ? "Read aloud is not available in this browser."
          : speaking
            ? "Stop reading aloud"
            : "Read this chapter aloud with your device voice"
      }
      aria-pressed={speaking}
      onClick={onPress}
    >
      {speaking ? (
        <>
          <Square className="size-4" aria-hidden />
          Stop
        </>
      ) : (
        <>
          <Volume2 className="size-4" aria-hidden />
          Listen
        </>
      )}
    </Button>
  );
}
