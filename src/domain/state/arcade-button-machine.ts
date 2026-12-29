export type ArcadeState =
  | "OFF"
  | "GREETING"
  | "READY"
  | "RECORDING"
  | "THINKING"
  | "SPEAKING"
  | "ERROR";

export type ArcadeEvent =
  | "START_SESSION"
  | "GREETING_END"
  | "START_RECORDING"
  | "SEND_TRANSCRIPT"
  | "CANCEL_RECORDING"
  | "ANSWER_READY"
  | "SPEAKING_END"
  | "INTERRUPT"
  | "END_SESSION"
  | "FAIL";

export interface ArcadeStateMeta {
  readonly label: string;
  readonly colorHex: string;
}

export const ARCADE_STATE_META: Record<ArcadeState, ArcadeStateMeta> = {
  OFF: {
    label: "STANDBY",
    colorHex: "#6E6E73",
  },
  GREETING: {
    label: "GREETING",
    colorHex: "#D97706",
  },
  READY: {
    label: "READY",
    colorHex: "#E11D48",
  },
  RECORDING: {
    label: "RECORDING",
    colorHex: "#16A34A",
  },
  THINKING: {
    label: "THINKING",
    colorHex: "#0071E3",
  },
  SPEAKING: {
    label: "SPEAKING",
    colorHex: "#D97706",
  },
  ERROR: {
    label: "ERROR",
    colorHex: "#71717A",
  },
};

export function transitionArcadeState(
  current: ArcadeState,
  event: ArcadeEvent,
): ArcadeState {
  if (event === "END_SESSION") {
    return "OFF";
  }

  switch (current) {
    case "OFF":
      return event === "START_SESSION" ? "GREETING" : current;
    case "GREETING":
      if (event === "GREETING_END" || event === "INTERRUPT") return "READY";
      if (event === "FAIL") return "ERROR";
      return current;
    case "READY":
      if (event === "START_RECORDING") return "RECORDING";
      if (event === "SEND_TRANSCRIPT") return "THINKING";
      if (event === "FAIL") return "ERROR";
      return current;
    case "RECORDING":
      if (event === "SEND_TRANSCRIPT") return "THINKING";
      if (event === "CANCEL_RECORDING" || event === "INTERRUPT") return "READY";
      if (event === "FAIL") return "ERROR";
      return current;
    case "THINKING":
      if (event === "ANSWER_READY") return "SPEAKING";
      if (event === "INTERRUPT") return "READY";
      if (event === "FAIL") return "ERROR";
      return current;
    case "SPEAKING":
      if (event === "SPEAKING_END" || event === "INTERRUPT") return "READY";
      if (event === "FAIL") return "ERROR";
      return current;
    case "ERROR":
      if (event === "START_RECORDING" || event === "INTERRUPT") return "READY";
      if (event === "START_SESSION") return "GREETING";
      return current;
  }
}
