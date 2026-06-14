import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  ScrollView,
} from "react-native";
import { Message } from "../services/nimClient";
import { NVIDIA_AGENTS } from "../constants/agents";

interface Props {
  message: Message;
}

function CodeBlock({ code }: { code: string }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.codeScroll}
    >
      <View style={styles.codeBlock}>
        <Text style={styles.codeText}>{code.trim()}</Text>
      </View>
    </ScrollView>
  );
}

function parseContent(content: string) {
  const parts: { type: "text" | "code"; value: string; lang?: string }[] = [];
  const codeBlockRegex = /```(\w+)?\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", value: content.slice(lastIndex, match.index) });
    }
    parts.push({ type: "code", value: match[2], lang: match[1] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push({ type: "text", value: content.slice(lastIndex) });
  }

  return parts;
}

function StreamingCursor({ color }: { color: string }) {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0, duration: 500, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  return (
    <Animated.Text style={[styles.cursor, { color, opacity }]}>▋</Animated.Text>
  );
}

export default function MessageBubble({ message }: Props) {
  const agent = NVIDIA_AGENTS.find((a) => a.id === message.agentId);
  const agentColor = agent?.color ?? "#76b900";

  if (message.role === "user") {
    return (
      <View style={styles.userRow}>
        <View style={styles.userBubble}>
          <Text style={styles.userText}>{message.content}</Text>
        </View>
      </View>
    );
  }

  const parts = parseContent(message.content);

  return (
    <View style={styles.agentRow}>
      <View style={styles.agentMeta}>
        <View style={[styles.dot, { backgroundColor: agentColor }]} />
        <Text style={[styles.agentLabel, { color: agentColor }]}>
          {agent?.label ?? "Agent"} · NIM
          {message.isStreaming && "  thinking..."}
        </Text>
      </View>

      <View style={[styles.agentBubble, { borderLeftColor: agentColor }]}>
        {parts.map((part, i) =>
          part.type === "code" ? (
            <CodeBlock key={i} code={part.value} />
          ) : (
            <Text key={i} style={styles.agentText}>
              {part.value}
              {i === parts.length - 1 && message.isStreaming && (
                <StreamingCursor color={agentColor} />
              )}
            </Text>
          )
        )}

        {!message.isStreaming && message.latencyMs && (
          <Text style={styles.metaText}>
            {message.latencyMs}ms
            {message.tokens ? `  ·  ${message.tokens} tokens` : ""}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  userRow: {
    alignItems: "flex-end",
    marginVertical: 6,
    paddingHorizontal: 16,
  },
  userBubble: {
    backgroundColor: "#1a2e00",
    borderRadius: 16,
    borderBottomRightRadius: 4,
    borderWidth: 1,
    borderColor: "#2a4800",
    paddingHorizontal: 14,
    paddingVertical: 10,
    maxWidth: "80%",
  },
  userText: {
    color: "#a8d870",
    fontSize: 14,
    lineHeight: 20,
    fontFamily: "monospace",
  },
  agentRow: {
    marginVertical: 6,
    paddingHorizontal: 16,
  },
  agentMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  agentLabel: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1,
    fontFamily: "monospace",
  },
  agentBubble: {
    backgroundColor: "#0f0f1a",
    borderRadius: 4,
    borderTopRightRadius: 14,
    borderBottomRightRadius: 14,
    borderBottomLeftRadius: 14,
    borderWidth: 1,
    borderColor: "#1e1e2e",
    borderLeftWidth: 3,
    paddingHorizontal: 14,
    paddingVertical: 10,
    maxWidth: "88%",
  },
  agentText: {
    color: "#c8c8d8",
    fontSize: 14,
    lineHeight: 22,
    fontFamily: "monospace",
  },
  cursor: {
    fontSize: 14,
  },
  codeScroll: {
    marginVertical: 6,
  },
  codeBlock: {
    backgroundColor: "#050508",
    borderWidth: 1,
    borderColor: "#1e1e2e",
    borderLeftWidth: 3,
    borderLeftColor: "#76b900",
    borderRadius: 4,
    padding: 12,
  },
  codeText: {
    color: "#76b900",
    fontSize: 12,
    fontFamily: "monospace",
    lineHeight: 18,
  },
  metaText: {
    color: "#444",
    fontSize: 10,
    marginTop: 6,
    fontFamily: "monospace",
    letterSpacing: 0.5,
  },
});
