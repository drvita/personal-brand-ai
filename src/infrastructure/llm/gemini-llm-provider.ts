import type { LLMGenerateInput, LLMProviderPort } from "@/domain/ports/llm-provider.port";

export class GeminiLLMProvider implements LLMProviderPort {
  readonly providerName = "gemini";

  constructor(
    private readonly apiKey: string,
    private readonly model = "gemini-2.0-flash",
  ) {}

  async generateAnswer(input: LLMGenerateInput): Promise<string> {
    const contextText = input.context
      .map((item) => `[${item.chunk.title}]\n${item.chunk.content}`)
      .join("\n\n");

    const language = input.locale.toLowerCase().startsWith("es") ? "Spanish" : "English";
    const prompt = [
      `You are the concise voice assistant for Salvador González (Senior AI Engineer).`,
      `Answer ONLY from the context below in plain spoken ${language} (no markdown, no bullets).`,
      `Keep the response under ${input.maxChars} characters.`,
      `Context:\n${contextText}`,
      `Question: ${input.question}`,
    ].join("\n\n");

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent?key=${encodeURIComponent(this.apiKey)}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 160 },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini request failed with status ${response.status}`);
    }

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) {
      throw new Error("Gemini returned an empty response.");
    }
    return text;
  }
}
