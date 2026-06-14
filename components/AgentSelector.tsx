import React from "react";
import {
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
} from "react-native";
import { Agent, NVIDIA_AGENTS } from "../constants/agents";

interface Props {
  selected: Agent;
  onSelect: (agent: Agent) => void;
}

export default function AgentSelector({ selected, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {NVIDIA_AGENTS.map((agent) => {
        const isActive = agent.id === selected.id;
        return (
          <TouchableOpacity
            key={agent.id}
            onPress={() => onSelect(agent)}
            style={[
              styles.pill,
              isActive && { backgroundColor: agent.color, borderColor: agent.color },
              !isActive && { borderColor: agent.color + "40" },
            ]}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.pillText,
                { color: isActive ? "#000" : agent.color },
              ]}
            >
              {agent.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  pillText: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
    fontFamily: "monospace",
  },
});
