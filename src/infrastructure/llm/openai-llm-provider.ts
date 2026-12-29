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

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        temperature: 0.2,
        max_tokens: 160,
        messages: [
          {
            role: "system",
            content: `You are the concise voice assistant for Salvador González (Senior AI Engineer). Answer ONLY using the provided context in plain spoken ${language} (no markdown, under ${input.maxChars} characters).`,
          },
          {
            role: "user",
            content: `Context:\n${contextText}\n\nQuestion: ${input.question}`,
          },
        ],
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
