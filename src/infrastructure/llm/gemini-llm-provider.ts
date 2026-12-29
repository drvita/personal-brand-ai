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

    const historyText = (input.history ?? [])
      .map((t) => `${t.role === "user" ? "Visitor" : "Assistant"}: ${t.content}`)
      .join("\n");

    const language = input.locale.toLowerCase().startsWith("es") ? "Spanish" : "English";
    const prompt = [
      `You are the warm, concise, conversational voice assistant for Salvador González (Senior AI Engineer).`,
      `Reply naturally as if speaking out loud in a real dialogue in ${language} (no markdown, no bullets, no raw URLs).`,
      `Answer ONLY using the provided CV context. Keep the reply under ${input.maxChars} characters and feel free to invite a natural follow-up.`,
      historyText ? `Recent conversation:\n${historyText}` : "",
      `Context:\n${contextText}`,
      `Latest question: ${input.question}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent?key=${encodeURIComponent(this.apiKey)}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.35, maxOutputTokens: 160 },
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
