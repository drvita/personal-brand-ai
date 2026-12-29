import { describe, expect, it, vi } from "vitest";
import { AskAssistantUseCase } from "@/application/use-cases/ask-assistant.use-case";
import type { KnowledgeChunk, ProfileData, RagIndex } from "@/domain/entities/profile";
import type { KnowledgeRepositoryPort } from "@/domain/ports/knowledge-repository.port";
import type { LLMProviderPort } from "@/domain/ports/llm-provider.port";
import { MockLLMProvider } from "@/infrastructure/llm/mock-llm-provider";
import {
  HybridLexicalRetriever,
  tokenizeText,
} from "@/infrastructure/rag/hybrid-lexical-retriever";

const sampleChunks: KnowledgeChunk[] = [
  {
    id: "p1",
    source: "content/profile.json",
    title: "PRJ-01 TalentFlow AI",
    content: "TalentFlow AI automates candidate screening with pgvector and LangGraph.",
    tokens: tokenizeText("TalentFlow AI automates candidate screening pgvector LangGraph"),
  },
];

const fakeRepo: KnowledgeRepositoryPort = {
  async getProfile(): Promise<ProfileData> {
    throw new Error("unused");
  },
  async getRagIndex(): Promise<RagIndex> {
    return {
      schemaVersion: 1,
      generatedAt: "2026-12-28T00:00:00Z",
      totalChunks: sampleChunks.length,
      chunks: sampleChunks,
    };
  },
  async getAllChunks(): Promise<readonly KnowledgeChunk[]> {
    return sampleChunks;
  },
};

describe("AskAssistantUseCase", () => {
  it("retrieves relevant chunks and caps response length", async () => {
    const useCase = new AskAssistantUseCase(
      fakeRepo,
      new HybridLexicalRetriever(),
      new MockLLMProvider(),
      160,
      3,
    );

    const result = await useCase.execute({
      question: "Tell me about LangGraph and TalentFlow",
      locale: "en-US",
    });

    expect(result.provider).toBe("mock");
    expect(result.sources).toContain("PRJ-01 TalentFlow AI");
    expect(result.answer.length).toBeLessThanOrEqual(160);
    expect(result.answer).toContain("TalentFlow AI");
  });

  it("forwards bounded conversation history to the LLM provider", async () => {
    const spyProvider: LLMProviderPort = {
      providerName: "spy",
      generateAnswer: vi.fn(async () => "Sure, let's dive deeper into TalentFlow."),
    };

    const useCase = new AskAssistantUseCase(
      fakeRepo,
      new HybridLexicalRetriever(),
      spyProvider,
    );

    const longHistory = Array.from({ length: 8 }, (_, idx) => ({
      role: idx % 2 === 0 ? ("user" as const) : ("assistant" as const),
      content: `Turn ${idx + 1}`,
    }));

    await useCase.execute({
      question: "What about its architecture?",
      locale: "es-MX",
      history: longHistory,
    });

    expect(spyProvider.generateAnswer).toHaveBeenCalledTimes(1);
    const callArg = vi.mocked(spyProvider.generateAnswer).mock.calls[0]?.[0];
    expect(callArg?.history).toHaveLength(6);
    expect(callArg?.history?.[0]?.content).toBe("Turn 3");
  });

  it("produces natural Spanish follow-up wording in mock mode", async () => {
    const useCase = new AskAssistantUseCase(
      fakeRepo,
      new HybridLexicalRetriever(),
      new MockLLMProvider(),
      380,
      3,
    );

    const result = await useCase.execute({
      question: "¿Qué hace TalentFlow?",
      locale: "es-MX",
      history: [{ role: "user", content: "Hola" }],
    });

    expect(result.answer).toContain("Buena pregunta");
    expect(result.answer).toContain("TalentFlow AI");
  });

  it("rejects empty questions", async () => {
    const useCase = new AskAssistantUseCase(
      fakeRepo,
      new HybridLexicalRetriever(),
      new MockLLMProvider(),
    );

    await expect(useCase.execute({ question: "   " })).rejects.toThrow(
      "Question cannot be empty.",
    );
  });
});
