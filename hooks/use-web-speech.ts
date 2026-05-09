"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function getSynth(): SpeechSynthesis | null {
  if (typeof window === "undefined") return null;
  return window.speechSynthesis ?? null;
}

/** Chrome/Chromium often needs voices warmed up before the first utterance. */
function primeVoices() {
  try {
    getSynth()?.getVoices();
  } catch {
    /* ignore */
  }
}

export function useWebSpeech() {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    const synth = getSynth();
    if (!synth) return;

    const onVoicesChanged = () => primeVoices();
    synth.addEventListener("voiceschanged", onVoicesChanged);
    primeVoices();

    return () => {
      synth.removeEventListener("voiceschanged", onVoicesChanged);
      synth.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    getSynth()?.cancel();
    utteranceRef.current = null;
    setSpeaking(false);
  }, []);

  const speak = useCallback((text: string) => {
    const synth = getSynth();
    const trimmed = text.trim();
    if (!synth || !trimmed) return;

    synth.cancel();
    primeVoices();

    const u = new SpeechSynthesisUtterance(trimmed);
    utteranceRef.current = u;
    u.onend = () => {
      utteranceRef.current = null;
      setSpeaking(false);
    };
    u.onerror = () => {
      utteranceRef.current = null;
      setSpeaking(false);
    };

    setSpeaking(true);
    synth.speak(u);
  }, []);

  return { supported, speaking, speak, stop };
}
