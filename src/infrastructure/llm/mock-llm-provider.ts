import type { LLMGenerateInput, LLMProviderPort } from "@/domain/ports/llm-provider.port";

export class MockLLMProvider implements LLMProviderPort {
  readonly providerName = "mock";

  async generateAnswer(input: LLMGenerateInput): Promise<string> {
    const isSpanish = input.locale.toLowerCase().startsWith("es");
    const hasHistory = (input.history?.length ?? 0) > 0;
    const top = input.context[0];

    if (!top) {
      return isSpanish
        ? "Salvador es Senior AI Engineer con más de 20 años construyendo software en producción. ¿Te interesa algún proyecto o su stack técnico?"
        : "Salvador is a Senior AI Engineer with over 20 years shipping production software. Would you like to hear about one of his 6 public AI projects or his tech stack?";
    }

    const cleanBody = top.chunk.content
      .replace(/[`#*]/g, "")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/\s+/g, " ")
      .trim();

    const firstSentence =
      cleanBody.match(/[^.!?]+[.!?]+/)?.[0]?.trim() ?? cleanBody;

    const lead = isSpanish
      ? hasHistory
        ? `Buena pregunta. Sobre ${top.chunk.title}: `
        : `Claro. En relación con ${top.chunk.title}, `
      : hasHistory
        ? `Good follow-up. On ${top.chunk.title}: `
        : `Sure. Looking at ${top.chunk.title}, `;

    const followUp = isSpanish
      ? " ¿Quieres profundizar en la arquitectura o en otro proyecto?"
      : " Would you like to dive into the architecture or another project?";

    const combined = `${lead}${firstSentence}${followUp}`;
    if (combined.length <= input.maxChars) {
      return combined;
    }

    const compact = `${lead}${firstSentence}`;
    if (compact.length <= input.maxChars) {
      return compact;
    }

    return `${compact.slice(0, input.maxChars - 3).trimEnd()}...`;
  }
}
