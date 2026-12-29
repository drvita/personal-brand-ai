import type { ProfileData, SupportedLang } from "@/domain/entities/profile";
import type { KnowledgeRepositoryPort } from "@/domain/ports/knowledge-repository.port";

export class GetProfileUseCase {
  constructor(private readonly knowledgeRepository: KnowledgeRepositoryPort) {}

  async execute(lang: SupportedLang = "en"): Promise<ProfileData> {
    return this.knowledgeRepository.getProfile(lang);
  }
}
