import { useEffect, useRef, useState } from "react";

interface Options {
  /** Animate characters one by one (typewriter effect) */
  typewriter?: boolean;
  /** Milliseconds between characters in typewriter mode */
  typewriterSpeed?: number;
}

/**
 * Manages displayed text for streaming responses.
 * In normal mode: mirrors `text` directly (chunks arrive via state updates).
 * In typewriter mode: animates the full text character by character.
 */
export function useStreamingText(
  text: string,
  isStreaming: boolean,
  options: Options = {}
) {
  const { typewriter = false, typewriterSpeed = 12 } = options;
  const [displayed, setDisplayed] = useState(typewriter ? "" : text);
  const indexRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!typewriter) {
      setDisplayed(text);
      return;
    }

    // Text was cleared/reset
    if (text.length === 0) {
      setDisplayed("");
      indexRef.current = 0;
      return;
    }

    // Nothing new to animate
    if (indexRef.current >= text.length) return;

    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      if (indexRef.current >= text.length) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        return;
      }
      indexRef.current += 1;
      setDisplayed(text.slice(0, indexRef.current));
    }, typewriterSpeed);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [text, typewriter, typewriterSpeed]);

  // When streaming stops, snap to full text immediately
  useEffect(() => {
    if (!isStreaming && typewriter) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      indexRef.current = text.length;
      setDisplayed(text);
    }
  }, [isStreaming, text, typewriter]);

  const isAnimating =
    typewriter && displayed.length < text.length;

  return { displayed, isAnimating };
}
