"use client";

import type { VoicePort } from "@/domain/ports/voice.port";

interface SpeechRecognitionResultLike {
  readonly 0: { readonly transcript: string };
}

interface SpeechRecognitionEventLike {
  readonly results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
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

export class BrowserVoiceAdapter implements VoicePort {
  private activeRecognition: SpeechRecognitionLike | null = null;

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
      utterance.rate = 1.02;
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      window.speechSynthesis.speak(utterance);
    });
  }

  listen(locale: string): Promise<string> {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      return Promise.reject(new Error("Speech recognition is not supported in this browser."));
    }

    return new Promise((resolve, reject) => {
      const recognition = new Ctor();
      this.activeRecognition = recognition;
      recognition.lang = locale;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      let settled = false;

      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript?.trim() ?? "";
        settled = true;
        this.activeRecognition = null;
        if (transcript) {
          resolve(transcript);
        } else {
          reject(new Error("No speech detected."));
        }
      };

      recognition.onerror = (event) => {
        settled = true;
        this.activeRecognition = null;
        reject(new Error(event.error ?? "Microphone error."));
      };

      recognition.onend = () => {
        this.activeRecognition = null;
        if (!settled) {
          reject(new Error("Listening ended without speech."));
        }
      };

      recognition.start();
    });
  }

  stop(): void {
    if (this.activeRecognition) {
      this.activeRecognition.abort();
      this.activeRecognition = null;
    }
    if (this.isSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
  }
}
