import fs from "node:fs";
import path from "node:path";
import type { KnowledgeChunk, ProfileData, RagIndex, SupportedLang } from "@/domain/entities/profile";
import type { KnowledgeRepositoryPort } from "@/domain/ports/knowledge-repository.port";
import { loadProfileSync } from "@/infrastructure/content/fs-profile-loader";
import { ragIndexSchema } from "@/infrastructure/content/schemas";

let cachedIndex: RagIndex | null = null;

export class StaticJsonKnowledgeRepository implements KnowledgeRepositoryPort {
  async getProfile(lang: SupportedLang = "en"): Promise<ProfileData> {
    return loadProfileSync(lang);
  }

  async getRagIndex(): Promise<RagIndex> {
    if (cachedIndex && process.env.NODE_ENV === "production") {
      return cachedIndex;
    }

    const indexPath = path.join(process.cwd(), "src", "generated", "rag-index.json");
    if (!fs.existsSync(indexPath)) {
      return {
        schemaVersion: 1,
        generatedAt: new Date(0).toISOString(),
        totalChunks: 0,
        chunks: [],
      };
    }

    const raw = fs.readFileSync(indexPath, "utf8");
    const parsed = ragIndexSchema.parse(JSON.parse(raw));
    cachedIndex = parsed;
    return parsed;
  }

  async getAllChunks(): Promise<readonly KnowledgeChunk[]> {
    const index = await this.getRagIndex();
    return index.chunks;
  }
}
