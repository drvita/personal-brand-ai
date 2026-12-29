import { describe, expect, it } from "vitest";
import { transitionArcadeState } from "@/domain/state/arcade-button-machine";

describe("arcade-button-machine (SPEC-006 conversational FSM)", () => {
  it("walks through the full 2-step multi-turn conversation cycle", () => {
    let state = transitionArcadeState("OFF", "START_SESSION");
    expect(state).toBe("GREETING");

    state = transitionArcadeState(state, "GREETING_END");
    expect(state).toBe("READY");

    state = transitionArcadeState(state, "START_RECORDING");
    expect(state).toBe("RECORDING");

    state = transitionArcadeState(state, "SEND_TRANSCRIPT");
    expect(state).toBe("THINKING");

    state = transitionArcadeState(state, "ANSWER_READY");
    expect(state).toBe("SPEAKING");

    // Automatically returns to READY for follow-up turns
    state = transitionArcadeState(state, "SPEAKING_END");
    expect(state).toBe("READY");

    state = transitionArcadeState(state, "END_SESSION");
    expect(state).toBe("OFF");
  });

  it("supports cancel, interrupt, and error recovery", () => {
    expect(transitionArcadeState("RECORDING", "CANCEL_RECORDING")).toBe("READY");
    expect(transitionArcadeState("SPEAKING", "INTERRUPT")).toBe("READY");
    expect(transitionArcadeState("THINKING", "FAIL")).toBe("ERROR");
    expect(transitionArcadeState("ERROR", "INTERRUPT")).toBe("READY");
    expect(transitionArcadeState("ERROR", "START_SESSION")).toBe("GREETING");
    expect(transitionArcadeState("THINKING", "END_SESSION")).toBe("OFF");
  });
});
