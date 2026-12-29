"use client";

import type { VoicePort } from "@/domain/ports/voice.port";

interface SpeechRecognitionAlternativeLike {
  readonly transcript: string;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly 0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function pickPreferredVoice(locale: string): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const langPrefix = locale.toLowerCase().split("-")[0] ?? "en";
  const matching = voices.filter((v) =>
    v.lang.toLowerCase().startsWith(langPrefix),
  );
  if (matching.length === 0) return null;

  const preferredNames =
    langPrefix === "es"
      ? ["Paulina", "Monica", "Mónica", "Google español", "Jorge", "Sabina"]
      : ["Samantha", "Daniel", "Karen", "Google US English", "Alex", "Moira"];

  for (const name of preferredNames) {
    const found = matching.find((v) =>
      v.name.toLowerCase().includes(name.toLowerCase()),
    );
    if (found) return found;
  }

  return matching.find((v) => v.localService) ?? matching[0] ?? null;
}

export class BrowserVoiceAdapter implements VoicePort {
  private activeRecognition: SpeechRecognitionLike | null = null;
  private finalTranscript = "";
  private interimTranscript = "";
  private stopResolve: ((transcript: string) => void) | null = null;

  isRecognitionSupported(): boolean {
    return getRecognitionCtor() !== null;
  }

  isSynthesisSupported(): boolean {
    return typeof window !== "undefined" && "speechSynthesis" in window;
  }

  speak(text: string, locale: string): Promise<void> {
    if (!this.isSynthesisSupported()) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = locale;
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      const voice = pickPreferredVoice(locale);
      if (voice) {
        utterance.voice = voice;
      }

      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      window.speechSynthesis.speak(utterance);
    });
  }

  stopSpeaking(): void {
    if (this.isSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
  }

  startRecording(
    locale: string,
    onTranscriptUpdate: (liveTranscript: string) => void,
    onError?: (errorMessage: string) => void,
  ): void {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      onError?.("Speech recognition is not supported in this browser.");
      return;
    }

    this.cancelRecording();
    this.finalTranscript = "";
    this.interimTranscript = "";

    const recognition = new Ctor();
    this.activeRecognition = recognition;
    recognition.lang = locale;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let interim = "";
      let finals = this.finalTranscript;

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const piece = result?.[0]?.transcript ?? "";
        if (result?.isFinal) {
          finals = `${finals} ${piece}`.trim();
        } else {
          interim = `${interim} ${piece}`.trim();
        }
      }

      this.finalTranscript = finals;
      this.interimTranscript = interim;
      onTranscriptUpdate(`${finals} ${interim}`.trim());
    };

    recognition.onerror = (event) => {
      if (event.error === "aborted") return;
      onError?.(event.error ?? "Microphone error.");
    };

    recognition.onend = () => {
      const combined = `${this.finalTranscript} ${this.interimTranscript}`.trim();
      this.activeRecognition = null;
      if (this.stopResolve) {
        const resolve = this.stopResolve;
        this.stopResolve = null;
        resolve(combined);
      }
    };

    recognition.start();
  }

  stopRecording(): Promise<string> {
    const combined = `${this.finalTranscript} ${this.interimTranscript}`.trim();
    if (!this.activeRecognition) {
      return Promise.resolve(combined);
    }

    return new Promise((resolve) => {
      const timeout = window.setTimeout(() => {
        this.stopResolve = null;
        resolve(`${this.finalTranscript} ${this.interimTranscript}`.trim());
      }, 800);

      this.stopResolve = (text) => {
        window.clearTimeout(timeout);
        resolve(text);
      };

      try {
        this.activeRecognition?.stop();
      } catch {
        window.clearTimeout(timeout);
        this.stopResolve = null;
        resolve(combined);
      }
    });
  }

  cancelRecording(): void {
    this.stopResolve = null;
    this.finalTranscript = "";
    this.interimTranscript = "";
    if (this.activeRecognition) {
      try {
        this.activeRecognition.abort();
      } catch {
        // Ignore already-stopped recognition errors
      }
      this.activeRecognition = null;
    }
  }
}
