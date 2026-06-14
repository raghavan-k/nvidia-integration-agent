import { useState, useRef, useCallback } from "react";
import { Message, streamNIMResponse, NIMError } from "../services/nimClient";
import { Agent } from "../constants/agents";

let msgId = 0;
const uid = () => String(++msgId);

export function useChat(agent: Agent, apiKey: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastTokensPerSec, setLastTokensPerSec] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    async (userText: string) => {
      if (!userText.trim() || isLoading) return;
      setError(null);

      const userMsg: Message = {
        id: uid(),
        role: "user",
        content: userText.trim(),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMsg]);

      const assistantId = uid();
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: "assistant",
          content: "",
          agentId: agent.id,
          timestamp: new Date(),
          isStreaming: true,
        },
      ]);
      setIsLoading(true);

      abortRef.current = new AbortController();

      const history = [
        { role: "system", content: agent.systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: userText.trim() },
      ];

      try {
        const gen = streamNIMResponse(
          { apiKey, model: agent.model },
          history,
          abortRef.current.signal
        );

        let result = await gen.next();
        while (!result.done) {
          const { delta } = result.value;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: m.content + delta }
                : m
            )
          );
          result = await gen.next();
        }

        // result.value is StreamResult when done === true
        const { totalTokens, latencyMs } = result.value;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, isStreaming: false, tokens: totalTokens, latencyMs }
              : m
          )
        );
        setLastTokensPerSec(
          latencyMs > 0 ? Math.round((totalTokens / latencyMs) * 1000) : 0
        );
      } catch (err: any) {
        if (err?.name === "AbortError") {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, isStreaming: false } : m
            )
          );
        } else {
          const msg =
            err instanceof NIMError ? err.message : (err?.message ?? "Network error");
          setError(msg);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: `Error: ${msg}`, isStreaming: false }
                : m
            )
          );
        }
      } finally {
        setIsLoading(false);
      }
    },
    [agent, apiKey, isLoading, messages]
  );

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    lastTokensPerSec,
    sendMessage,
    stopGeneration,
    clearMessages,
  };
}
