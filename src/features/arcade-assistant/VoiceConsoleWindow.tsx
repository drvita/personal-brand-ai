"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Mic, Square, Subtitles, Volume2 } from "lucide-react";
import {
  ARCADE_STATE_META,
  transitionArcadeState,
  type ArcadeEvent,
  type ArcadeState,
} from "@/domain/state/arcade-button-machine";
import { BrowserVoiceAdapter } from "@/infrastructure/voice/browser-voice-adapter";
import { WindowChromeBar } from "@/features/editorial-cv/WindowChromeBar";

interface VoiceConsoleWindowProps {
  greetingText?: string;
}

const SAMPLE_QUESTIONS = [
  "Which projects prove your LangGraph and RAG experience?",
  "Tell me about your Edge computer vision project.",
  "What is your background and availability?",
];

const LEGEND_STATES: readonly ArcadeState[] = [
  "IDLE",
  "LISTENING",
  "THINKING",
  "SPEAKING",
];

export function VoiceConsoleWindow({
  greetingText = "Hello! Ask me about Salvador's AI engineering projects, architecture approach, or experience.",
}: VoiceConsoleWindowProps) {
  const [state, setState] = useState<ArcadeState>("IDLE");
  const [subtitlesOn, setSubtitlesOn] = useState(true);
  const [caption, setCaption] = useState<string>(
    "Ready. Tap the red button to ask by voice, or trigger a sample prompt below.",
  );
  const [sources, setSources] = useState<readonly string[]>([]);
  const micSupported = useSyncExternalStore(
    () => () => {},
    () => new BrowserVoiceAdapter().isRecognitionSupported(),
    () => true,
  );

  const voiceRef = useRef<BrowserVoiceAdapter | null>(null);
  const stateRef = useRef<ArcadeState>("IDLE");

  useEffect(() => {
    const adapter = new BrowserVoiceAdapter();
    voiceRef.current = adapter;
    return () => {
      adapter.stop();
    };
  }, []);

  const dispatch = useCallback((event: ArcadeEvent) => {
    const next = transitionArcadeState(stateRef.current, event);
    stateRef.current = next;
    setState(next);
  }, []);

  const askAndSpeak = useCallback(
    async (question: string) => {
      const voice = voiceRef.current;
      dispatch("TRANSCRIPT_READY");
      setCaption(`Searching CV for: "${question}"`);
      setSources([]);

      try {
        const res = await fetch("/api/assistant/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, locale: "en-US" }),
        });

        if (!res.ok) {
          throw new Error(`Assistant returned ${res.status}`);
        }

        const data = (await res.json()) as {
          answer: string;
          sources: string[];
        };

        setSources(data.sources ?? []);
        setCaption(data.answer);
        dispatch("ANSWER_READY");

        if (voice) {
          await voice.speak(data.answer, "en-US");
        }
        dispatch("SPEAKING_END");
      } catch {
        setCaption("Could not complete the voice query. Please tap again to retry.");
        dispatch("FAIL");
      }
    },
    [dispatch],
  );

  const getCurrentState = (): ArcadeState => stateRef.current;

  const handleArcadePress = useCallback(async () => {
    const voice = voiceRef.current;
    const current = getCurrentState();

    if (current !== "IDLE" && current !== "ERROR") {
      voice?.stop();
      dispatch("PRESS");
      setCaption("Stopped. Tap the red button when ready.");
      return;
    }

    dispatch("PRESS");
    setSources([]);
    setCaption(greetingText);

    try {
      if (voice) {
        await voice.speak(greetingText, "en-US");
      }
      if (getCurrentState() !== "GREETING") return;

      if (!voice?.isRecognitionSupported()) {
        setCaption(
          "Your browser does not support voice recognition. Tap a sample question below.",
        );
        dispatch("RESET");
        return;
      }

      dispatch("GREETING_END");
      setCaption("Listening... ask a question about Salvador's CV or projects.");
      const transcript = await voice.listen("en-US");
      if (getCurrentState() !== "LISTENING") return;

      await askAndSpeak(transcript);
    } catch {
      if (getCurrentState() !== "IDLE") {
        setCaption("Microphone unavailable or no speech detected. Tap to retry or use a sample prompt.");
        dispatch("FAIL");
      }
    }
  }, [askAndSpeak, dispatch, greetingText]);

  const handleSamplePrompt = useCallback(
    async (question: string) => {
      const voice = voiceRef.current;
      voice?.stop();
      stateRef.current = "LISTENING";
      setState("LISTENING");
      await askAndSpeak(question);
    },
    [askAndSpeak],
  );

  const meta = ARCADE_STATE_META[state];
  const isActive = state !== "IDLE" && state !== "ERROR";

  return (
    <div className="osx-window rounded-[14px] overflow-hidden">
      <WindowChromeBar
        title="VOICE RAG CONSOLE · v1.0"
        rightSlot={
          <button
            type="button"
            onClick={() => setSubtitlesOn((prev) => !prev)}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-medium transition-colors ${
              subtitlesOn
                ? "border-[#0071E3] bg-[#EFF6FF] text-[#0071E3]"
                : "border-[#D2D2D7] bg-white text-[#6E6E73]"
            }`}
            aria-pressed={subtitlesOn}
          >
            <Subtitles className="h-3 w-3" aria-hidden="true" />
            <span>CC {subtitlesOn ? "ON" : "OFF"}</span>
          </button>
        }
      />

      <div className="p-6 flex flex-col items-center text-center gap-5">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] font-medium text-[#6E6E73]">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: meta.colorHex }}
            aria-hidden="true"
          />
          <span>STATE: {meta.label}</span>
        </div>

        {/* Tactile Arcade Push-Button (Flat, Solid Hard-Bevel Shadow, Zero Gradients) */}
        <button
          type="button"
          onClick={handleArcadePress}
          className="group relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#1D1D1F] text-white transition-transform active:translate-y-1 cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#0071E3]/40"
          style={{
            backgroundColor: meta.colorHex,
            boxShadow: isActive ? "0 3px 0 #1D1D1F" : "0 7px 0 #1D1D1F",
          }}
          aria-label={isActive ? "Stop voice assistant" : "Press to ask my CV by voice"}
        >
          {state === "SPEAKING" || state === "GREETING" ? (
            <Volume2 className="h-10 w-10" aria-hidden="true" />
          ) : isActive ? (
            <Square className="h-8 w-8 fill-current" aria-hidden="true" />
          ) : (
            <Mic className="h-10 w-10" aria-hidden="true" />
          )}
        </button>

        <div className="space-y-1">
          <p className="font-mono-tech text-xs font-semibold tracking-wider text-[#1D1D1F]">
            {isActive ? "TAP TO STOP" : "PRESS TO ASK MY CV"}
          </p>
          <p className="text-xs text-[#6E6E73]">{meta.hint}</p>
        </div>

        {/* LED State Legend */}
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-y border-[#E5E5EA] py-2.5 w-full">
          {LEGEND_STATES.map((s) => (
            <span
              key={s}
              className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#6E6E73]"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: ARCADE_STATE_META[s].colorHex }}
              />
              {s}
            </span>
          ))}
        </div>

        {subtitlesOn ? (
          <div
            className="w-full rounded-xl border border-[#E5E5EA] bg-[#FAFAFC] px-4 py-3 text-left"
            aria-live="polite"
          >
            <p className="text-xs leading-relaxed text-[#1D1D1F]">{caption}</p>
            {sources.length > 0 ? (
              <p className="mt-2 font-mono-tech text-[10px] text-[#6E6E73]">
                Sources: {sources.join(" · ")}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="w-full space-y-2 text-left">
          <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#6E6E73]">
            {micSupported ? "Or quick voice prompts:" : "Try a quick voice prompt:"}
          </p>
          <div className="flex flex-col gap-1.5">
            {SAMPLE_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSamplePrompt(q)}
                className="w-full rounded-lg border border-[#E5E5EA] bg-white px-3 py-1.5 text-left text-[11px] text-[#1D1D1F] hover:border-[#0071E3] hover:text-[#0071E3] transition-colors cursor-pointer"
              >
                “{q}”
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
