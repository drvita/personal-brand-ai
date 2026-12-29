"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Mic, Power, Send, Square, Subtitles, X } from "lucide-react";
import type { ConversationTurn } from "@/domain/entities/profile";
import {
  ARCADE_STATE_META,
  transitionArcadeState,
  type ArcadeEvent,
  type ArcadeState,
} from "@/domain/state/arcade-button-machine";
import { WindowChromeBar } from "@/features/editorial-cv/WindowChromeBar";
import { BrowserVoiceAdapter } from "@/infrastructure/voice/browser-voice-adapter";

type LocaleOption = "en-US" | "es-MX";

interface LogEntry {
  readonly id: number;
  readonly role: "user" | "assistant";
  readonly content: string;
  readonly sources?: readonly string[];
}

const COPY = {
  "en-US": {
    greeting:
      "Hi! I'm Salvador's voice assistant. Whenever you're ready, tap Record to ask about his AI projects or experience.",
    startBtn: "Start Voice Session",
    startHint: "Step 1: Initialize the agent. Then record & send your question.",
    recordBtn: "Record Question",
    recordHint: "Step 2: Tap to record. You control when to send the transcript.",
    sendBtn: "Send Transcript",
    cancelBtn: "Cancel",
    recordingLabel: "Listening live...",
    recordingEmpty: "Speak your question — live transcript appears here.",
    thinkingLabel: "Analyzing CV & generating response...",
    speakingLabel: "Speaking response...",
    interruptBtn: "Interrupt",
    endSessionBtn: "End Session",
    promptsLabel: "Quick voice prompts:",
    micFallback: "Mic unavailable in this browser — use a quick prompt below.",
    retryBtn: "Try Again",
    you: "You",
    assistant: "Assistant",
    prompts: [
      "Which projects prove your LangGraph and RAG experience?",
      "Tell me about your Edge computer vision project.",
      "What is your background and availability?",
    ],
  },
  "es-MX": {
    greeting:
      "¡Hola! Soy el asistente de voz de Salvador. Cuando estés listo, pulsa Grabar para preguntarme sobre sus proyectos de IA o su experiencia.",
    startBtn: "Iniciar Sesión de Voz",
    startHint: "Paso 1: Inicia el agente. Luego graba y envía tu pregunta.",
    recordBtn: "Grabar Pregunta",
    recordHint: "Paso 2: Pulsa para grabar. Tú decides cuándo enviar la transcripción.",
    sendBtn: "Enviar Transcripción",
    cancelBtn: "Cancelar",
    recordingLabel: "Escuchando en vivo...",
    recordingEmpty: "Haz tu pregunta — la transcripción aparece aquí en vivo.",
    thinkingLabel: "Buscando en el CV y generando respuesta...",
    speakingLabel: "Reproduciendo respuesta...",
    interruptBtn: "Interrumpir",
    endSessionBtn: "Terminar",
    promptsLabel: "Preguntas rápidas por voz:",
    micFallback: "Micrófono no disponible — usa una pregunta rápida abajo.",
    retryBtn: "Reintentar",
    you: "Tú",
    assistant: "Asistente",
    prompts: [
      "¿Qué proyectos prueban tu experiencia en LangGraph y RAG?",
      "Cuéntame del proyecto de visión por computadora en Edge.",
      "¿Cuál es tu trayectoria y disponibilidad actual?",
    ],
  },
} as const;

export function VoiceConsoleWindow() {
  const [locale, setLocale] = useState<LocaleOption>("en-US");
  const [state, setState] = useState<ArcadeState>("OFF");
  const [subtitlesOn, setSubtitlesOn] = useState(true);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [log, setLog] = useState<readonly LogEntry[]>([]);
  const [providerMode, setProviderMode] = useState<"mock" | "live">("mock");

  const micSupported = useSyncExternalStore(
    () => () => {},
    () => new BrowserVoiceAdapter().isRecognitionSupported(),
    () => true,
  );

  const voiceRef = useRef<BrowserVoiceAdapter | null>(null);
  const stateRef = useRef<ArcadeState>("OFF");
  const historyRef = useRef<ConversationTurn[]>([]);
  const nextIdRef = useRef(1);
  const logEndRef = useRef<HTMLDivElement | null>(null);

  const copy = COPY[locale];
  const meta = ARCADE_STATE_META[state];

  const getCurrentState = (): ArcadeState => stateRef.current;

  useEffect(() => {
    const adapter = new BrowserVoiceAdapter();
    voiceRef.current = adapter;

    let active = true;
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { llmProvider?: string } | null) => {
        if (!active || !data?.llmProvider) return;
        setProviderMode(data.llmProvider === "mock" ? "mock" : "live");
      })
      .catch(() => {
        // Keep mock badge on network failure
      });

    return () => {
      active = false;
      adapter.cancelRecording();
      adapter.stopSpeaking();
    };
  }, []);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [log]);

  const dispatch = useCallback((event: ArcadeEvent) => {
    const next = transitionArcadeState(stateRef.current, event);
    stateRef.current = next;
    setState(next);
  }, []);

  const appendLog = useCallback(
    (role: "user" | "assistant", content: string, sources?: readonly string[]) => {
      const id = nextIdRef.current;
      nextIdRef.current += 1;
      setLog((prev) => [...prev.slice(-7), { id, role, content, sources }]);
      historyRef.current = [
        ...historyRef.current.slice(-5),
        { role, content },
      ];
    },
    [],
  );

  const sendTranscriptToAgent = useCallback(
    async (question: string) => {
      const clean = question.trim();
      if (!clean) {
        setErrorMsg(
          locale === "es-MX"
            ? "No se detectó voz. Intenta grabar de nuevo."
            : "No speech detected. Please try recording again.",
        );
        dispatch("CANCEL_RECORDING");
        return;
      }

      setErrorMsg("");
      setLiveTranscript("");
      const priorHistory = historyRef.current.slice(-6);
      appendLog("user", clean);
      dispatch("SEND_TRANSCRIPT");

      try {
        const res = await fetch("/api/assistant/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: clean,
            locale,
            history: priorHistory,
          }),
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data = (await res.json()) as {
          answer: string;
          sources: string[];
          provider: string;
        };

        if (getCurrentState() !== "THINKING") return;

        setProviderMode(data.provider === "mock" ? "mock" : "live");
        appendLog("assistant", data.answer, data.sources);
        dispatch("ANSWER_READY");

        if (voiceRef.current) {
          await voiceRef.current.speak(data.answer, locale);
        }
        if (getCurrentState() === "SPEAKING") {
          dispatch("SPEAKING_END");
        }
      } catch {
        setErrorMsg(
          locale === "es-MX"
            ? "No se pudo obtener respuesta del agente. Intenta de nuevo."
            : "Could not reach the voice agent. Please try again.",
        );
        dispatch("FAIL");
      }
    },
    [appendLog, dispatch, locale],
  );

  const handleStartSession = useCallback(async () => {
    setErrorMsg("");
    setLiveTranscript("");
    dispatch("START_SESSION");

    try {
      if (voiceRef.current) {
        await voiceRef.current.speak(copy.greeting, locale);
      }
      if (getCurrentState() === "GREETING") {
        dispatch("GREETING_END");
      }
    } catch {
      if (getCurrentState() === "GREETING") {
        dispatch("GREETING_END");
      }
    }
  }, [copy.greeting, dispatch, locale]);

  const handleStartRecording = useCallback(() => {
    const voice = voiceRef.current;
    if (!voice || !voice.isRecognitionSupported()) {
      setErrorMsg(copy.micFallback);
      return;
    }

    setErrorMsg("");
    setLiveTranscript("");
    voice.stopSpeaking();
    dispatch("START_RECORDING");

    voice.startRecording(
      locale,
      (transcript) => setLiveTranscript(transcript),
      (err) => {
        setErrorMsg(err);
        dispatch("CANCEL_RECORDING");
      },
    );
  }, [copy.micFallback, dispatch, locale]);

  const handleSendRecording = useCallback(async () => {
    const voice = voiceRef.current;
    const finalText = voice ? await voice.stopRecording() : liveTranscript;
    await sendTranscriptToAgent(finalText || liveTranscript);
  }, [liveTranscript, sendTranscriptToAgent]);

  const handleCancelRecording = useCallback(() => {
    voiceRef.current?.cancelRecording();
    setLiveTranscript("");
    dispatch("CANCEL_RECORDING");
  }, [dispatch]);

  const handleInterrupt = useCallback(() => {
    voiceRef.current?.stopSpeaking();
    voiceRef.current?.cancelRecording();
    setLiveTranscript("");
    dispatch("INTERRUPT");
  }, [dispatch]);

  const handleEndSession = useCallback(() => {
    voiceRef.current?.stopSpeaking();
    voiceRef.current?.cancelRecording();
    setLiveTranscript("");
    setErrorMsg("");
    dispatch("END_SESSION");
  }, [dispatch]);

  const handleSamplePrompt = useCallback(
    async (question: string) => {
      voiceRef.current?.stopSpeaking();
      voiceRef.current?.cancelRecording();
      if (getCurrentState() === "OFF") {
        stateRef.current = "READY";
        setState("READY");
      }
      await sendTranscriptToAgent(question);
    },
    [sendTranscriptToAgent],
  );

  const toggleLocale = useCallback(
    (next: LocaleOption) => {
      if (next === locale) return;
      voiceRef.current?.stopSpeaking();
      voiceRef.current?.cancelRecording();
      setLocale(next);
      setLiveTranscript("");
      if (getCurrentState() !== "OFF") {
        dispatch("INTERRUPT");
      }
    },
    [dispatch, locale],
  );

  return (
    <div className="osx-window rounded-[14px] overflow-hidden">
      <WindowChromeBar
        title="VOICE RAG CONSOLE · v2.0"
        rightSlot={
          <div className="flex items-center gap-1.5">
            <span
              className={`rounded-full border px-2 py-0.5 font-mono-tech text-[9px] font-semibold uppercase tracking-wider ${
                providerMode === "live"
                  ? "border-[#16A34A] bg-[#ECFDF5] text-[#15803D]"
                  : "border-[#D2D2D7] bg-white text-[#6E6E73]"
              }`}
              title={
                providerMode === "live"
                  ? "Connected to live LLM provider"
                  : "Running in grounded Demo (mock) mode"
              }
            >
              {providerMode === "live" ? "LIVE AI" : "DEMO"}
            </span>

            <div className="inline-flex rounded-full border border-[#D2D2D7] bg-white p-0.5 font-mono-tech text-[10px]">
              {(["en-US", "es-MX"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggleLocale(opt)}
                  className={`rounded-full px-1.5 py-0.5 font-medium transition-colors cursor-pointer ${
                    locale === opt
                      ? "bg-[#0071E3] text-white"
                      : "text-[#6E6E73] hover:text-[#1D1D1F]"
                  }`}
                  aria-pressed={locale === opt}
                >
                  {opt === "en-US" ? "EN" : "ES"}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSubtitlesOn((prev) => !prev)}
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono-tech text-[10px] font-medium transition-colors cursor-pointer ${
                subtitlesOn
                  ? "border-[#0071E3] bg-[#EFF6FF] text-[#0071E3]"
                  : "border-[#D2D2D7] bg-white text-[#6E6E73]"
              }`}
              aria-pressed={subtitlesOn}
              aria-label="Toggle subtitles"
            >
              <Subtitles className="h-3 w-3" aria-hidden="true" />
              <span>CC</span>
            </button>
          </div>
        }
      />

      <div className="p-5 flex flex-col gap-4">
        {/* Status header */}
        <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] text-[#6E6E73]">
          <span className="inline-flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: meta.colorHex }}
              aria-hidden="true"
            />
            <span>STATE: {meta.label}</span>
          </span>
          {state !== "OFF" ? (
            <button
              type="button"
              onClick={handleEndSession}
              className="inline-flex items-center gap-1 text-[10px] text-[#6E6E73] hover:text-[#1D1D1F] transition-colors cursor-pointer"
            >
              <Power className="h-3 w-3" aria-hidden="true" />
              <span>{copy.endSessionBtn}</span>
            </button>
          ) : null}
        </div>

        {/* Dynamic Stage Panel */}
        <div className="rounded-xl border border-[#E5E5EA] bg-[#FAFAFC] p-5 flex flex-col items-center text-center gap-4 min-h-[176px] justify-center">
          {state === "OFF" ? (
            <>
              <button
                type="button"
                onClick={handleStartSession}
                className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#1D1D1F] bg-[#0071E3] text-white transition-transform active:translate-y-1 cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#0071E3]/40"
                style={{ boxShadow: "0 5px 0 #1D1D1F" }}
                aria-label={copy.startBtn}
              >
                <Power className="h-8 w-8" aria-hidden="true" />
              </button>
              <div className="space-y-1">
                <p className="font-mono-tech text-xs font-semibold tracking-wider text-[#1D1D1F]">
                  {copy.startBtn.toUpperCase()}
                </p>
                <p className="text-xs text-[#6E6E73] max-w-xs">{copy.startHint}</p>
              </div>
            </>
          ) : null}

          {state === "GREETING" || state === "SPEAKING" ? (
            <>
              <div className="flex items-center justify-center gap-1.5 h-16" aria-hidden="true">
                {[0, 0.14, 0.28, 0.18, 0.08].map((delay, idx) => (
                  <span
                    key={idx}
                    className="voice-bar w-2.5 h-14 rounded-full bg-[#D97706]"
                    style={{ animationDelay: `${delay}s` }}
                  />
                ))}
              </div>
              <p className="font-mono-tech text-xs font-semibold text-[#1D1D1F]">
                {copy.speakingLabel}
              </p>
              <button
                type="button"
                onClick={handleInterrupt}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D2D2D7] bg-white px-4 py-1.5 text-xs font-medium text-[#1D1D1F] hover:border-[#1D1D1F] transition-colors cursor-pointer"
              >
                <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                <span>{copy.interruptBtn}</span>
              </button>
            </>
          ) : null}

          {state === "READY" ? (
            <>
              <button
                type="button"
                onClick={handleStartRecording}
                className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#1D1D1F] bg-[#E11D48] text-white transition-transform active:translate-y-1 cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#E11D48]/40"
                style={{ boxShadow: "0 5px 0 #1D1D1F" }}
                aria-label={copy.recordBtn}
              >
                <Mic className="h-8 w-8" aria-hidden="true" />
              </button>
              <div className="space-y-1">
                <p className="font-mono-tech text-xs font-semibold tracking-wider text-[#1D1D1F]">
                  {copy.recordBtn.toUpperCase()}
                </p>
                <p className="text-xs text-[#6E6E73] max-w-xs">{copy.recordHint}</p>
              </div>
            </>
          ) : null}

          {state === "RECORDING" ? (
            <>
              <div className="w-full rounded-lg border border-[#16A34A] bg-white px-3.5 py-2.5 text-left min-h-[58px]">
                <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[#15803D] mb-1">
                  {copy.recordingLabel}
                </p>
                <p className="text-xs leading-relaxed text-[#1D1D1F]">
                  {liveTranscript || copy.recordingEmpty}
                </p>
              </div>
              <div className="flex items-center gap-2 w-full">
                <button
                  type="button"
                  onClick={handleCancelRecording}
                  className="inline-flex items-center justify-center gap-1 rounded-full border border-[#D2D2D7] bg-white px-4 py-2 text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.cancelBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSendRecording}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#16A34A] border border-[#15803D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#15803D] transition-colors cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.sendBtn}</span>
                </button>
              </div>
            </>
          ) : null}

          {state === "THINKING" ? (
            <div className="w-full max-w-xs space-y-3 py-4">
              <div
                className="h-3 w-full overflow-hidden rounded-full border border-[#D2D2D7] bg-[#E5E5EA]"
                role="progressbar"
                aria-label={copy.thinkingLabel}
              >
                <div className="osx-loader-bar h-full w-2/5 rounded-full bg-[#0071E3]" />
              </div>
              <p className="font-mono-tech text-xs font-medium text-[#1D1D1F]">
                {copy.thinkingLabel}
              </p>
            </div>
          ) : null}

          {state === "ERROR" ? (
            <div className="space-y-3">
              <p className="text-xs text-[#1D1D1F]">{errorMsg || copy.retryBtn}</p>
              <button
                type="button"
                onClick={() => dispatch("INTERRUPT")}
                className="rounded-full bg-[#0071E3] px-5 py-2 text-xs font-medium text-white hover:bg-[#0062C4] transition-colors cursor-pointer"
              >
                {copy.retryBtn}
              </button>
            </div>
          ) : null}

          {errorMsg && state !== "ERROR" ? (
            <p className="text-[11px] font-medium text-[#B91C1C]">{errorMsg}</p>
          ) : null}
        </div>

        {/* Subtitles / Conversation Log */}
        {subtitlesOn && log.length > 0 ? (
          <div
            className="w-full max-h-40 overflow-y-auto rounded-xl border border-[#E5E5EA] bg-white px-3.5 py-2.5 space-y-2.5 text-left"
            aria-live="polite"
          >
            {log.map((entry) => (
              <div key={entry.id} className="space-y-0.5">
                <p className="font-mono-tech text-[9px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                  {entry.role === "user" ? copy.you : copy.assistant}
                </p>
                <p className="text-xs leading-relaxed text-[#1D1D1F]">
                  {entry.content}
                </p>
                {entry.sources && entry.sources.length > 0 ? (
                  <p className="font-mono-tech text-[9px] text-[#6E6E73]">
                    Sources: {entry.sources.join(" · ")}
                  </p>
                ) : null}
              </div>
            ))}
            <div ref={logEndRef} />
          </div>
        ) : null}

        {/* Quick voice prompts */}
        <div className="w-full space-y-1.5 text-left pt-1 border-t border-[#E5E5EA]">
          <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#6E6E73]">
            {micSupported ? copy.promptsLabel : copy.micFallback}
          </p>
          <div className="flex flex-col gap-1.5">
            {copy.prompts.map((q) => (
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
