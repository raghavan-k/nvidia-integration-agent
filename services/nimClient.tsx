export interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  agentId?: string;
  timestamp: Date;
  isStreaming?: boolean;
  tokens?: number;
  latencyMs?: number;
}

export interface NIMConfig {
  apiKey: string;
  model: string;
  maxTokens?: number;
  temperature?: number;
  topP?: number;
}

const NIM_BASE_URL = "https://integrate.api.nvidia.com/v1";

export async function streamNIMResponse(
  config: NIMConfig,
  messages: { role: string; content: string }[],
  onChunk: (text: string) => void,
  onDone: (totalTokens: number, latencyMs: number) => void,
  onError: (error: string) => void,
  signal?: AbortSignal
): Promise<void> {
  const startTime = Date.now();

  try {
    const response = await fetch(`${NIM_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        max_tokens: config.maxTokens ?? 1024,
        temperature: config.temperature ?? 0.7,
        top_p: config.topP ?? 0.9,
        stream: true,
      }),
      signal,
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      onError(err?.message ?? `HTTP ${response.status}`);
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      onError("No response body");
      return;
    }

    const decoder = new TextDecoder();
    let totalTokens = 0;
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === "data: [DONE]") continue;
        if (!trimmed.startsWith("data: ")) continue;

        try {
          const json = JSON.parse(trimmed.slice(6));
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) {
            onChunk(delta);
          }
          if (json.usage?.total_tokens) {
            totalTokens = json.usage.total_tokens;
          }
        } catch {
          // ignore malformed chunks
        }
      }
    }

    onDone(totalTokens, Date.now() - startTime);
  } catch (error: any) {
    if (error?.name === "AbortError") return;
    onError(error?.message ?? "Network error");
  }
}

export async function fetchNIMModels(apiKey: string): Promise<string[]> {
  try {
    const response = await fetch(`${NIM_BASE_URL}/models`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!response.ok) return [];
    const data = await response.json();
    return data.data?.map((m: any) => m.id) ?? [];
  } catch {
    return [];
  }
}
