import type { AssistantAnswer, ConversationTurn } from "@/domain/entities/profile";
import type { KnowledgeRepositoryPort } from "@/domain/ports/knowledge-repository.port";
import type { LLMProviderPort } from "@/domain/ports/llm-provider.port";
import type { RetrieverPort } from "@/domain/ports/retriever.port";

export interface AskAssistantInput {
  readonly question: string;
  readonly locale?: string;
  readonly history?: readonly ConversationTurn[];
}

const MAX_HISTORY_TURNS = 6;

export class AskAssistantUseCase {
  constructor(
    private readonly knowledgeRepository: KnowledgeRepositoryPort,
    private readonly retriever: RetrieverPort,
    private readonly llmProvider: LLMProviderPort,
    private readonly maxResponseChars = 380,
    private readonly topK = 3,
  ) {}

  async execute(input: AskAssistantInput): Promise<AssistantAnswer> {
    const trimmed = input.question.trim();
    if (!trimmed) {
      throw new Error("Question cannot be empty.");
    }

    const locale = input.locale ?? "en-US";
    const boundedHistory = (input.history ?? []).slice(-MAX_HISTORY_TURNS);
    const chunks = await this.knowledgeRepository.getAllChunks();
    const retrieved = this.retriever.retrieve(trimmed, chunks, this.topK);

    const rawAnswer = await this.llmProvider.generateAnswer({
      question: trimmed,
      locale,
      context: retrieved,
      maxChars: this.maxResponseChars,
      history: boundedHistory,
    });

    const normalized = rawAnswer.replace(/\s+/g, " ").trim();
    const answer =
      normalized.length > this.maxResponseChars
        ? `${normalized.slice(0, this.maxResponseChars - 3).trimEnd()}...`
        : normalized;

    const sources = Array.from(
      new Set(retrieved.map((item) => item.chunk.title)),
    );

    return {
      answer,
      sources,
      provider: this.llmProvider.providerName,
    };
  }
}
