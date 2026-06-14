import { useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";

export interface NIMSettings {
  apiKey: string;
  streaming: boolean;
  temperature: number;
  maxTokens: number;
}

const DEFAULTS: NIMSettings = {
  apiKey: "",
  streaming: true,
  temperature: 0.7,
  maxTokens: 1024,
};

const KEYS = {
  apiKey: "nim_api_key",
  streaming: "nim_streaming",
  temperature: "nim_temperature",
  maxTokens: "nim_max_tokens",
} as const;

export function useNIMSettings() {
  const [settings, setSettings] = useState<NIMSettings>(DEFAULTS);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Reload settings every time the screen is focused
  useFocusEffect(
    useCallback(() => {
      async function load() {
        try {
          const pairs = await AsyncStorage.multiGet(Object.values(KEYS));
          const map = Object.fromEntries(pairs.map(([k, v]) => [k, v]));
          setSettings({
            apiKey: map[KEYS.apiKey] ?? DEFAULTS.apiKey,
            streaming: map[KEYS.streaming] !== "false",
            temperature: map[KEYS.temperature]
              ? parseFloat(map[KEYS.temperature])
              : DEFAULTS.temperature,
            maxTokens: map[KEYS.maxTokens]
              ? parseInt(map[KEYS.maxTokens], 10)
              : DEFAULTS.maxTokens,
          });
        } catch (e) {
          console.warn("useNIMSettings load error:", e);
        } finally {
          setIsLoaded(true);
        }
      }
      load();
    }, [])
  );

  const saveSettings = useCallback(async (next: Partial<NIMSettings>) => {
    setIsSaving(true);
    try {
      const merged = { ...settings, ...next };
      await AsyncStorage.multiSet([
        [KEYS.apiKey, merged.apiKey.trim()],
        [KEYS.streaming, String(merged.streaming)],
        [KEYS.temperature, String(merged.temperature)],
        [KEYS.maxTokens, String(merged.maxTokens)],
      ]);
      setSettings(merged);
      return true;
    } catch (e) {
      console.warn("useNIMSettings save error:", e);
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [settings]);

  const clearSettings = useCallback(async () => {
    await AsyncStorage.multiRemove(Object.values(KEYS));
    setSettings(DEFAULTS);
  }, []);

  return { settings, isLoaded, isSaving, saveSettings, clearSettings };
}
