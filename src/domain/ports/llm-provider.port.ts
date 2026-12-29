import type { RetrievedChunk } from "../entities/profile";

export interface LLMGenerateInput {
  readonly question: string;
  readonly locale: string;
  readonly context: readonly RetrievedChunk[];
  readonly maxChars: number;
}

export interface LLMProviderPort {
  readonly providerName: string;
  generateAnswer(input: LLMGenerateInput): Promise<string>;
}
