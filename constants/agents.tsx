export interface Agent {
  id: string;
  label: string;
  model: string;
  description: string;
  systemPrompt: string;
  color: string;
}

export const NVIDIA_AGENTS: Agent[] = [
  {
    id: "llama",
    label: "Llama 3.1",
    model: "meta/llama-3.1-70b-instruct",
    description: "General purpose · 70B",
    systemPrompt:
      "You are a helpful, accurate, and concise AI assistant powered by NVIDIA NIM. Provide clear and well-structured responses.",
    color: "#76b900",
  },
  {
    id: "mistral",
    label: "Mistral",
    model: "mistralai/mistral-7b-instruct-v0.3",
    description: "Fast · 7B",
    systemPrompt:
      "You are Mistral, a fast and efficient AI assistant. Be concise and precise in your responses.",
    color: "#ff7000",
  },
  {
    id: "codestral",
    label: "Codestral",
    model: "mistralai/codestral-22b-instruct-v0.1",
    description: "Code specialist · 22B",
    systemPrompt:
      "You are Codestral, an expert coding assistant. Provide accurate, well-commented code with explanations. Prefer idiomatic solutions.",
    color: "#0070f3",
  },
  {
    id: "nemotron",
    label: "Nemotron",
    model: "nvidia/nemotron-4-340b-instruct",
    description: "NVIDIA · 340B",
    systemPrompt:
      "You are Nemotron, NVIDIA's most capable AI assistant. Provide detailed, expert-level responses across all domains.",
    color: "#76b900",
  },
  {
    id: "phi3",
    label: "Phi-3",
    model: "microsoft/phi-3-mini-128k-instruct",
    description: "Compact · 3.8B",
    systemPrompt:
      "You are Phi-3, a compact but powerful AI assistant by Microsoft, running on NVIDIA NIM.",
    color: "#9333ea",
  },
];
