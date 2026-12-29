export type ArcadeState =
  | "IDLE"
  | "GREETING"
  | "LISTENING"
  | "THINKING"
  | "SPEAKING"
  | "ERROR";

export type ArcadeEvent =
  | "PRESS"
  | "GREETING_END"
  | "TRANSCRIPT_READY"
  | "ANSWER_READY"
  | "SPEAKING_END"
  | "FAIL"
  | "RESET";

export interface ArcadeStateMeta {
  readonly label: string;
  readonly hint: string;
  readonly colorHex: string;
}

export const ARCADE_STATE_META: Record<ArcadeState, ArcadeStateMeta> = {
  IDLE: {
    label: "IDLE",
    hint: "Press to ask my CV by voice",
    colorHex: "#E11D48",
  },
  GREETING: {
    label: "GREETING",
    hint: "Playing greeting...",
    colorHex: "#D97706",
  },
  LISTENING: {
    label: "LISTENING",
    hint: "Listening to your question...",
    colorHex: "#16A34A",
  },
  THINKING: {
    label: "THINKING",
    hint: "Searching CV knowledge (RAG)...",
    colorHex: "#0071E3",
  },
  SPEAKING: {
    label: "SPEAKING",
    hint: "Speaking answer...",
    colorHex: "#D97706",
  },
  ERROR: {
    label: "ERROR",
    hint: "Tap again to retry",
    colorHex: "#71717A",
  },
};

export function transitionArcadeState(
  current: ArcadeState,
  event: ArcadeEvent,
): ArcadeState {
  if (event === "RESET") {
    return "IDLE";
  }

  switch (current) {
    case "IDLE":
      return event === "PRESS" ? "GREETING" : current;
    case "GREETING":
      if (event === "GREETING_END") return "LISTENING";
      if (event === "PRESS") return "IDLE";
      if (event === "FAIL") return "ERROR";
      return current;
    case "LISTENING":
      if (event === "TRANSCRIPT_READY") return "THINKING";
      if (event === "PRESS") return "IDLE";
      if (event === "FAIL") return "ERROR";
      return current;
    case "THINKING":
      if (event === "ANSWER_READY") return "SPEAKING";
      if (event === "FAIL") return "ERROR";
      return current;
    case "SPEAKING":
      if (event === "SPEAKING_END" || event === "PRESS") return "IDLE";
      if (event === "FAIL") return "ERROR";
      return current;
    case "ERROR":
      return event === "PRESS" ? "GREETING" : current;
  }
}
