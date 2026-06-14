import { useState, useRef, useCallback } from "react";

export interface AgentMetrics {
  latencyMs: number;
  tokensPerSec: number;
  totalTokens: number;
  requestCount: number;
  errorCount: number;
  avgLatencyMs: number;
}

const INITIAL: AgentMetrics = {
  latencyMs: 0,
  tokensPerSec: 0,
  totalTokens: 0,
  requestCount: 0,
  errorCount: 0,
  avgLatencyMs: 0,
};

export function useAgentMetrics() {
  const [metrics, setMetrics] = useState<AgentMetrics>(INITIAL);
  const latencyHistory = useRef<number[]>([]);

  const recordSuccess = useCallback(
    (totalTokens: number, latencyMs: number) => {
      latencyHistory.current.push(latencyMs);
      // Keep last 20 samples for rolling average
      if (latencyHistory.current.length > 20) latencyHistory.current.shift();

      const avgLatencyMs = Math.round(
        latencyHistory.current.reduce((a, b) => a + b, 0) /
          latencyHistory.current.length
      );

      setMetrics((prev) => ({
        latencyMs,
        tokensPerSec:
          latencyMs > 0 ? Math.round((totalTokens / latencyMs) * 1000) : 0,
        totalTokens: prev.totalTokens + totalTokens,
        requestCount: prev.requestCount + 1,
        errorCount: prev.errorCount,
        avgLatencyMs,
      }));
    },
    []
  );

  const recordError = useCallback(() => {
    setMetrics((prev) => ({ ...prev, errorCount: prev.errorCount + 1 }));
  }, []);

  const resetMetrics = useCallback(() => {
    latencyHistory.current = [];
    setMetrics(INITIAL);
  }, []);

  // Derived display values
  const display = {
    latency:
      metrics.latencyMs > 0 ? `${metrics.latencyMs}ms` : "--",
    tokensPerSec:
      metrics.tokensPerSec > 0 ? `${metrics.tokensPerSec}` : "--",
    avgLatency:
      metrics.avgLatencyMs > 0 ? `${metrics.avgLatencyMs}ms` : "--",
    totalTokens:
      metrics.totalTokens > 0 ? `${metrics.totalTokens}` : "--",
    requests: String(metrics.requestCount),
    errors: String(metrics.errorCount),
  };

  return { metrics, display, recordSuccess, recordError, resetMetrics };
}
