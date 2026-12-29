import type { ProfileData } from "@/domain/entities/profile";
import type { KnowledgeRepositoryPort } from "@/domain/ports/knowledge-repository.port";

export class GetProfileUseCase {
  constructor(private readonly knowledgeRepository: KnowledgeRepositoryPort) {}

  async execute(): Promise<ProfileData> {
    return this.knowledgeRepository.getProfile();
  }
}
