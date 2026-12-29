import type { LLMGenerateInput, LLMProviderPort } from "@/domain/ports/llm-provider.port";

export class MockLLMProvider implements LLMProviderPort {
  readonly providerName = "mock";

  async generateAnswer(input: LLMGenerateInput): Promise<string> {
    const isSpanish = input.locale.toLowerCase().startsWith("es");
    const top = input.context[0];

    if (!top) {
      return isSpanish
        ? "Salvador González es Senior AI Engineer con más de 20 años construyendo software en producción. Puedes revisar sus 6 proyectos públicos de IA en GitHub."
        : "Salvador González is a Senior AI Engineer with over 20 years shipping production software. Explore his 6 public Apache 2.0 AI repositories on GitHub.";
    }

    const cleanContent = top.chunk.content
      .replace(/[`#*]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    if (cleanContent.length <= input.maxChars) {
      return cleanContent;
    }

    const firstTwoSentences = cleanContent.match(/[^.!?]+[.!?]+/g)?.slice(0, 2).join(" ");
    if (firstTwoSentences && firstTwoSentences.length <= input.maxChars) {
      return firstTwoSentences.trim();
    }

    return `${cleanContent.slice(0, input.maxChars - 3).trimEnd()}...`;
  }
}
