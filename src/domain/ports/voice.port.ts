export interface VoicePort {
  isRecognitionSupported(): boolean;
  isSynthesisSupported(): boolean;
  speak(text: string, locale: string): Promise<void>;
  listen(locale: string): Promise<string>;
  stop(): void;
}
