import { AskAssistantUseCase } from "@/application/use-cases/ask-assistant.use-case";
import { GetProfileUseCase } from "@/application/use-cases/get-profile.use-case";
import type { LLMProviderPort } from "@/domain/ports/llm-provider.port";
import { GeminiLLMProvider } from "@/infrastructure/llm/gemini-llm-provider";
import { MockLLMProvider } from "@/infrastructure/llm/mock-llm-provider";
import { OpenAILLMProvider } from "@/infrastructure/llm/openai-llm-provider";
import { HybridLexicalRetriever } from "@/infrastructure/rag/hybrid-lexical-retriever";
import { StaticJsonKnowledgeRepository } from "@/infrastructure/rag/static-json-knowledge-repository";
import { InMemoryRateLimiter } from "@/infrastructure/security/in-memory-rate-limiter";

const knowledgeRepository = new StaticJsonKnowledgeRepository();
const retriever = new HybridLexicalRetriever();

function parsePositiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const rateLimiter = new InMemoryRateLimiter(
  parsePositiveInt(process.env.RATE_LIMIT_MAX_PER_MIN, 20),
  60_000,
);

export function createLLMProvider(): LLMProviderPort {
  const requested = (process.env.LLM_PROVIDER ?? "mock").toLowerCase();

  if (requested === "gemini" && process.env.GEMINI_API_KEY) {
    return new GeminiLLMProvider(
      process.env.GEMINI_API_KEY,
      process.env.GEMINI_MODEL ?? "gemini-2.0-flash",
    );
  }

  if (requested === "openai" && process.env.OPENAI_API_KEY) {
    return new OpenAILLMProvider(
      process.env.OPENAI_API_KEY,
      process.env.OPENAI_MODEL ?? "gpt-4o-mini",
    );
  }

  return new MockLLMProvider();
}

export function getProfileUseCase(): GetProfileUseCase {
  return new GetProfileUseCase(knowledgeRepository);
}

export function getAskAssistantUseCase(): AskAssistantUseCase {
  const maxChars = parsePositiveInt(process.env.ASSISTANT_MAX_RESPONSE_CHARS, 380);
  return new AskAssistantUseCase(
    knowledgeRepository,
    retriever,
    createLLMProvider(),
    maxChars,
    3,
  );
}

export function getRateLimiter(): InMemoryRateLimiter {
  return rateLimiter;
}

export function getKnowledgeRepository(): StaticJsonKnowledgeRepository {
  return knowledgeRepository;
}
