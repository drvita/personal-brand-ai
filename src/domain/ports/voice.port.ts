export interface VoicePort {
  isRecognitionSupported(): boolean;
  isSynthesisSupported(): boolean;
  speak(text: string, locale: string): Promise<void>;
  stopSpeaking(): void;
  startRecording(
    locale: string,
    onTranscriptUpdate: (liveTranscript: string) => void,
    onError?: (errorMessage: string) => void,
  ): void;
  stopRecording(): Promise<string>;
  cancelRecording(): void;
}
