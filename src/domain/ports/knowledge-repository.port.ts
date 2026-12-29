import type { KnowledgeChunk, ProfileData, RagIndex } from "../entities/profile";

export interface KnowledgeRepositoryPort {
  getProfile(): Promise<ProfileData>;
  getRagIndex(): Promise<RagIndex>;
  getAllChunks(): Promise<readonly KnowledgeChunk[]>;
}
