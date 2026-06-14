import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import AgentSelector from "../../components/AgentSelector";
import MessageBubble from "../../components/MessageBubble";
import { NVIDIA_AGENTS, Agent } from "../../constants/agents";
import { useChat } from "../../hooks/useChat";

const METRICS_LABELS = ["LATENCY", "TOKENS/S", "GPU"];

export default function ChatScreen() {
  const [agent, setAgent] = useState<Agent>(NVIDIA_AGENTS[0]);
  const [apiKey, setApiKey] = useState("");
  const [input, setInput] = useState("");
  const flatListRef = useRef<FlatList>(null);

  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem("nim_api_key").then((k) => {
        if (k) setApiKey(k);
      });
    }, [])
  );

  const {
    messages,
    isLoading,
    error,
    lastTokensPerSec,
    sendMessage,
    stopGeneration,
    clearMessages,
  } = useChat(agent, apiKey);

  const handleSend = async () => {
    if (!apiKey) {
      Alert.alert(
        "API Key Required",
        "Please add your NVIDIA NIM API key in Settings.",
        [{ text: "OK" }]
      );
      return;
    }
    if (!input.trim()) return;
    const text = input;
    setInput("");
    await sendMessage(text);
  };

  const handleAgentChange = (newAgent: Agent) => {
    setAgent(newAgent);
    clearMessages();
  };

  const metrics = [
    { label: "LATENCY", value: isLoading ? "..." : "~50ms" },
    {
      label: "TOKENS/S",
      value: lastTokensPerSec > 0 ? String(lastTokensPerSec) : "--",
    },
    { label: "GPU", value: "H100" },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={90}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.nvBadge}>
              <Text style={styles.nvBadgeText}>NVIDIA</Text>
            </View>
            <Text style={styles.headerTitle}>AI Agents</Text>
            <View style={styles.headerRight}>
              <View style={[styles.nimDot, { backgroundColor: apiKey ? "#76b900" : "#444" }]} />
              <Text style={[styles.nimStatus, { color: apiKey ? "#76b900" : "#555" }]}>
                {apiKey ? "NIM CONNECTED" : "NO API KEY"}
              </Text>
            </View>
          </View>

          <AgentSelector selected={agent} onSelect={handleAgentChange} />

          {/* Metrics row */}
          <View style={styles.metrics}>
            {metrics.map((m) => (
              <View key={m.label} style={styles.metric}>
                <Text style={styles.metricVal}>{m.value}</Text>
                <Text style={styles.metricLabel}>{m.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Messages */}
        {messages.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>⚡</Text>
            <Text style={styles.emptyTitle}>
              {agent.label} ready
            </Text>
            <Text style={styles.emptySubtitle}>{agent.description}</Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages.filter((m) => m.role !== "system")}
            keyExtractor={(m) => m.id}
            renderItem={({ item }) => <MessageBubble message={item} />}
            contentContainerStyle={styles.messageList}
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({ animated: true })
            }
          />
        )}

        {/* Error banner */}
        {error && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle-outline" size={14} color="#ff4444" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Input area */}
        <View style={styles.inputArea}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder={`Message ${agent.label}...`}
            placeholderTextColor="#444"
            multiline
            maxLength={4000}
            onSubmitEditing={handleSend}
            returnKeyType="send"
          />
          {isLoading ? (
            <TouchableOpacity style={styles.stopBtn} onPress={stopGeneration}>
              <View style={styles.stopIcon} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[
                styles.sendBtn,
                { backgroundColor: agent.color },
                !input.trim() && styles.sendBtnDisabled,
              ]}
              onPress={handleSend}
              disabled={!input.trim()}
            >
              <Ionicons name="arrow-up" size={18} color="#000" />
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#0a0a0f",
  },
  flex: { flex: 1 },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: "#1e1e2e",
    paddingTop: 8,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 10,
  },
  nvBadge: {
    backgroundColor: "#76b900",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  nvBadgeText: {
    color: "#000",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    fontFamily: "monospace",
  },
  headerTitle: {
    color: "#e0e0e0",
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  nimDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  nimStatus: {
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 1,
    fontFamily: "monospace",
  },
  metrics: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: "#1e1e2e",
    gap: 24,
  },
  metric: { alignItems: "center" },
  metricVal: {
    color: "#76b900",
    fontSize: 13,
    fontWeight: "700",
    fontFamily: "monospace",
  },
  metricLabel: {
    color: "#444",
    fontSize: 9,
    letterSpacing: 1,
    fontFamily: "monospace",
    marginTop: 2,
  },
  messageList: {
    paddingTop: 12,
    paddingBottom: 12,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 60,
  },
  emptyIcon: {
    fontSize: 36,
    marginBottom: 12,
  },
  emptyTitle: {
    color: "#e0e0e0",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 4,
  },
  emptySubtitle: {
    color: "#444",
    fontSize: 13,
    fontFamily: "monospace",
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#1a0000",
    borderTopWidth: 1,
    borderTopColor: "#3a0000",
  },
  errorText: {
    color: "#ff4444",
    fontSize: 12,
    fontFamily: "monospace",
    flex: 1,
  },
  inputArea: {
    flexDirection: "row",
    alignItems: "flex-end",
    padding: 12,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: "#1e1e2e",
    backgroundColor: "#0a0a0f",
  },
  input: {
    flex: 1,
    backgroundColor: "#0f0f1a",
    borderWidth: 1,
    borderColor: "#1e2e00",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: "#c8c8d8",
    fontSize: 14,
    fontFamily: "monospace",
    maxHeight: 120,
    minHeight: 44,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },
  stopBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#1e1e2e",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
    borderWidth: 1,
    borderColor: "#444",
  },
  stopIcon: {
    width: 12,
    height: 12,
    backgroundColor: "#c8c8d8",
    borderRadius: 2,
  },
});
