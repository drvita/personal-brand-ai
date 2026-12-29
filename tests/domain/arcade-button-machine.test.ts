import { describe, expect, it } from "vitest";
import { transitionArcadeState } from "@/domain/state/arcade-button-machine";

describe("arcade-button-machine", () => {
  it("walks through the full happy-path voice cycle", () => {
    let state = transitionArcadeState("IDLE", "PRESS");
    expect(state).toBe("GREETING");

    state = transitionArcadeState(state, "GREETING_END");
    expect(state).toBe("LISTENING");

    state = transitionArcadeState(state, "TRANSCRIPT_READY");
    expect(state).toBe("THINKING");

    state = transitionArcadeState(state, "ANSWER_READY");
    expect(state).toBe("SPEAKING");

    state = transitionArcadeState(state, "SPEAKING_END");
    expect(state).toBe("IDLE");
  });

  it("allows stopping mid-flight and recovering from ERROR", () => {
    expect(transitionArcadeState("LISTENING", "PRESS")).toBe("IDLE");
    expect(transitionArcadeState("THINKING", "FAIL")).toBe("ERROR");
    expect(transitionArcadeState("ERROR", "PRESS")).toBe("GREETING");
    expect(transitionArcadeState("SPEAKING", "RESET")).toBe("IDLE");
  });
});
