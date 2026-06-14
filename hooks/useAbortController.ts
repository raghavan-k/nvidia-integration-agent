import { useRef, useCallback, useEffect } from "react";

/**
 * Provides a stable AbortController that auto-cancels on unmount.
 * Call `refresh()` to get a new signal for each request.
 */
export function useAbortController() {
  const controllerRef = useRef<AbortController>(new AbortController());

  // Auto-abort on unmount
  useEffect(() => {
    return () => {
      controllerRef.current.abort();
    };
  }, []);

  const refresh = useCallback((): AbortSignal => {
    controllerRef.current.abort(); // cancel any in-flight request
    controllerRef.current = new AbortController();
    return controllerRef.current.signal;
  }, []);

  const abort = useCallback(() => {
    controllerRef.current.abort();
  }, []);

  const signal = controllerRef.current.signal;

  return { signal, refresh, abort };
}
