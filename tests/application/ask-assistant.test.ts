import { describe, expect, it } from "vitest";
import { AskAssistantUseCase } from "@/application/use-cases/ask-assistant.use-case";
import type { KnowledgeChunk, ProfileData, RagIndex } from "@/domain/entities/profile";
import type { KnowledgeRepositoryPort } from "@/domain/ports/knowledge-repository.port";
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
      120,
      3,
    );

    const result = await useCase.execute({
      question: "Tell me about LangGraph and TalentFlow",
      locale: "en-US",
    });

    expect(result.provider).toBe("mock");
    expect(result.sources).toContain("PRJ-01 TalentFlow AI");
    expect(result.answer.length).toBeLessThanOrEqual(120);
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
