import type { KnowledgeChunk, ProfileData, RagIndex, SupportedLang } from "../entities/profile";

export interface KnowledgeRepositoryPort {
  getProfile(lang?: SupportedLang): Promise<ProfileData>;
  getRagIndex(): Promise<RagIndex>;
  getAllChunks(): Promise<readonly KnowledgeChunk[]>;
}
