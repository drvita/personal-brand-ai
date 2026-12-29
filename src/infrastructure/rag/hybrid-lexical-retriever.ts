import type { KnowledgeChunk, RetrievedChunk } from "@/domain/entities/profile";
import type { RetrieverPort } from "@/domain/ports/retriever.port";

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "are", "was", "were",
  "what", "who", "how", "why", "where", "when", "can", "you", "your", "about",
  "his", "her", "has", "have", "had", "into", "over", "que", "con", "por",
  "para", "las", "los", "una", "uno", "del", "sus", "como", "sobre", "tiene",
  "esta", "este", "mas", "pero", "cual", "cuales", "donde", "quien", "hola",
]);

export function tokenizeText(text: string): string[] {
  const normalized = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ");

  return normalized
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

export class HybridLexicalRetriever implements RetrieverPort {
  retrieve(
    query: string,
    chunks: readonly KnowledgeChunk[],
    topK = 3,
  ): readonly RetrievedChunk[] {
    if (chunks.length === 0) return [];

    const queryTokens = tokenizeText(query);
    if (queryTokens.length === 0) {
      return chunks.slice(0, topK).map((chunk) => ({ chunk, score: 0.1 }));
    }

    const avgDocLen =
      chunks.reduce((acc, c) => acc + Math.max(c.tokens.length, 1), 0) /
      chunks.length;
    const totalDocs = chunks.length;

    const docFreq = new Map<string, number>();
    for (const token of new Set(queryTokens)) {
      let count = 0;
      for (const chunk of chunks) {
        if (chunk.tokens.includes(token)) count += 1;
      }
      docFreq.set(token, count);
    }

    const k1 = 1.2;
    const b = 0.75;

    const scored: RetrievedChunk[] = chunks.map((chunk) => {
      const docLen = Math.max(chunk.tokens.length, 1);
      const tfMap = new Map<string, number>();
      for (const token of chunk.tokens) {
        tfMap.set(token, (tfMap.get(token) ?? 0) + 1);
      }

      const titleTokens = new Set(tokenizeText(chunk.title));
      let score = 0;

      for (const token of queryTokens) {
        const tf = tfMap.get(token) ?? 0;
        const df = docFreq.get(token) ?? 0;
        if (tf === 0 || df === 0) continue;

        const idf = Math.log(1 + (totalDocs - df + 0.5) / (df + 0.5));
        const denom = tf + k1 * (1 - b + b * (docLen / avgDocLen));
        score += idf * ((tf * (k1 + 1)) / denom);

        if (titleTokens.has(token)) {
          score += 0.6;
        }
      }

      return { chunk, score };
    });

    const filtered = scored
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);

    if (filtered.length === 0) {
      return chunks.slice(0, topK).map((chunk) => ({ chunk, score: 0.05 }));
    }

    return filtered.slice(0, topK);
  }
}
