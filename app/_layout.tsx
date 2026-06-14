import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function RootLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: "#0a0a0f" },
        headerTintColor: "#76b900",
        headerTitleStyle: {
          fontFamily: "monospace",
          fontWeight: "700",
          letterSpacing: 1,
          fontSize: 14,
        },
        tabBarStyle: {
          backgroundColor: "#0a0a0f",
          borderTopColor: "#1e1e2e",
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: "#76b900",
        tabBarInactiveTintColor: "#444",
        tabBarLabelStyle: {
          fontFamily: "monospace",
          fontSize: 10,
          letterSpacing: 1,
        },
      }}
    >
      <Tabs.Screen
        name="(tabs)/index"
        options={{
          title: "AGENTS",
          tabBarLabel: "AGENTS",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="terminal-outline" size={size} color={color} />
          ),
          headerTitle: "NVIDIA AI AGENTS",
        }}
      />
      <Tabs.Screen
        name="(tabs)/settings"
        options={{
          title: "SETTINGS",
          tabBarLabel: "SETTINGS",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
          headerTitle: "CONFIGURATION",
        }}
      />
    </Tabs>
  );
}
