import type { LLMGenerateInput, LLMProviderPort } from "@/domain/ports/llm-provider.port";

export class OpenAILLMProvider implements LLMProviderPort {
  readonly providerName = "openai";

  constructor(
    private readonly apiKey: string,
    private readonly model = "gpt-4o-mini",
  ) {}

  async generateAnswer(input: LLMGenerateInput): Promise<string> {
    const contextText = input.context
      .map((item) => `[${item.chunk.title}]\n${item.chunk.content}`)
      .join("\n\n");

    const language = input.locale.toLowerCase().startsWith("es") ? "Spanish" : "English";

    const messages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
      {
        role: "system",
        content: [
          `You are the warm, concise, conversational voice assistant for Salvador González (Senior AI Engineer).`,
          `Reply naturally as if speaking out loud in a real dialogue in ${language} (no markdown, no bullets, no raw URLs).`,
          `Answer ONLY using the provided CV context. Keep the reply under ${input.maxChars} characters.`,
          `Context:\n${contextText}`,
        ].join("\n\n"),
      },
      ...(input.history ?? []).map((t) => ({ role: t.role, content: t.content })),
      { role: "user", content: input.question },
    ];

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        temperature: 0.35,
        max_tokens: 160,
        messages,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI request failed with status ${response.status}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) {
      throw new Error("OpenAI returned an empty response.");
    }
    return text;
  }
}
