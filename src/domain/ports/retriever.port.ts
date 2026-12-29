import type { KnowledgeChunk, RetrievedChunk } from "../entities/profile";

export interface RetrieverPort {
  retrieve(
    query: string,
    chunks: readonly KnowledgeChunk[],
    topK?: number,
  ): readonly RetrievedChunk[];
}
