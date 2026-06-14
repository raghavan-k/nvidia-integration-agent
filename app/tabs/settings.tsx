import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ScrollView,
  Switch,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import { NVIDIA_AGENTS } from "../../constants/agents";

export default function SettingsScreen() {
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [streaming, setStreaming] = useState(true);
  const [temperature, setTemperature] = useState("0.7");
  const [maxTokens, setMaxTokens] = useState("1024");

  useFocusEffect(
    useCallback(() => {
      AsyncStorage.multiGet(["nim_api_key", "nim_streaming", "nim_temperature", "nim_max_tokens"]).then(
        (pairs) => {
          const map = Object.fromEntries(pairs.map(([k, v]) => [k, v]));
          if (map.nim_api_key) setApiKey(map.nim_api_key);
          if (map.nim_streaming !== null) setStreaming(map.nim_streaming !== "false");
          if (map.nim_temperature) setTemperature(map.nim_temperature);
          if (map.nim_max_tokens) setMaxTokens(map.nim_max_tokens);
        }
      );
    }, [])
  );

  const saveSettings = async () => {
    await AsyncStorage.multiSet([
      ["nim_api_key", apiKey.trim()],
      ["nim_streaming", String(streaming)],
      ["nim_temperature", temperature],
      ["nim_max_tokens", maxTokens],
    ]);
    Alert.alert("Saved", "Settings saved successfully.");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>AUTHENTICATION</Text>
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>NVIDIA NIM API Key</Text>
            <View style={styles.keyRow}>
              <TextInput
                style={[styles.input, styles.keyInput]}
                value={apiKey}
                onChangeText={setApiKey}
                placeholder="nvapi-..."
                placeholderTextColor="#444"
                secureTextEntry={!showKey}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={styles.eyeBtn}
                onPress={() => setShowKey((v) => !v)}
              >
                <Text style={styles.eyeText}>{showKey ? "hide" : "show"}</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.hint}>
              Get your key at{" "}
              <Text style={styles.link}>build.nvidia.com</Text>
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>INFERENCE</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.fieldLabel}>Streaming</Text>
              <Switch
                value={streaming}
                onValueChange={setStreaming}
                trackColor={{ true: "#76b900" }}
                thumbColor="#fff"
              />
            </View>

            <View style={styles.divider} />

            <Text style={styles.fieldLabel}>Temperature</Text>
            <TextInput
              style={styles.input}
              value={temperature}
              onChangeText={setTemperature}
              keyboardType="decimal-pad"
              placeholder="0.7"
              placeholderTextColor="#444"
            />

            <Text style={[styles.fieldLabel, { marginTop: 12 }]}>Max Tokens</Text>
            <TextInput
              style={styles.input}
              value={maxTokens}
              onChangeText={setMaxTokens}
              keyboardType="number-pad"
              placeholder="1024"
              placeholderTextColor="#444"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>AVAILABLE MODELS</Text>
          <View style={styles.card}>
            {NVIDIA_AGENTS.map((agent, i) => (
              <View key={agent.id}>
                {i > 0 && <View style={styles.divider} />}
                <View style={styles.agentRow}>
                  <View style={[styles.colorDot, { backgroundColor: agent.color }]} />
                  <View style={styles.agentInfo}>
                    <Text style={styles.agentName}>{agent.label}</Text>
                    <Text style={styles.agentModel}>{agent.model}</Text>
                  </View>
                  <Text style={styles.agentDesc}>{agent.description}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={saveSettings}>
          <Text style={styles.saveBtnText}>SAVE SETTINGS</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0a0a0f" },
  container: { padding: 16, paddingBottom: 40 },
  section: { marginBottom: 24 },
  sectionLabel: {
    color: "#76b900",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    fontFamily: "monospace",
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    backgroundColor: "#0f0f1a",
    borderWidth: 1,
    borderColor: "#1e1e2e",
    borderRadius: 12,
    padding: 16,
  },
  fieldLabel: {
    color: "#888",
    fontSize: 11,
    letterSpacing: 1,
    fontFamily: "monospace",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#050508",
    borderWidth: 1,
    borderColor: "#1e1e2e",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#c8c8d8",
    fontSize: 13,
    fontFamily: "monospace",
  },
  keyRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  keyInput: { flex: 1 },
  eyeBtn: {
    backgroundColor: "#1e1e2e",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  eyeText: {
    color: "#76b900",
    fontSize: 11,
    fontFamily: "monospace",
  },
  hint: { color: "#444", fontSize: 11, marginTop: 6, fontFamily: "monospace" },
  link: { color: "#76b900" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  divider: { height: 1, backgroundColor: "#1e1e2e", marginVertical: 12 },
  agentRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  colorDot: { width: 8, height: 8, borderRadius: 4 },
  agentInfo: { flex: 1 },
  agentName: { color: "#c8c8d8", fontSize: 13, fontWeight: "600", fontFamily: "monospace" },
  agentModel: { color: "#444", fontSize: 10, fontFamily: "monospace", marginTop: 2 },
  agentDesc: { color: "#666", fontSize: 10, fontFamily: "monospace" },
  saveBtn: {
    backgroundColor: "#76b900",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
  saveBtnText: {
    color: "#000",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 2,
    fontFamily: "monospace",
  },
});
