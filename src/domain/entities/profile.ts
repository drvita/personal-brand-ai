export type SupportedLang = "en" | "es";

export interface ProjectItem {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly outcome: string;
  readonly architecture: string;
  readonly stack: readonly string[];
  readonly repoUrl: string;
}

export interface CapabilityItem {
  readonly index: string;
  readonly title: string;
  readonly description: string;
}

export interface TrackRecordItem {
  readonly label: string;
  readonly value: string;
  readonly detail: string;
}

export interface PrincipleItem {
  readonly index: string;
  readonly title: string;
  readonly description: string;
}

export interface ProfileData {
  readonly schemaVersion: number;
  readonly name: string;
  readonly shortMark: string;
  readonly role: string;
  readonly eyebrow: string;
  readonly headline: string;
  readonly summary: string;
  readonly location: string;
  readonly availability: string;
  readonly email: string;
  readonly linkedinUrl: string;
  readonly githubUrl: string;
  readonly avatarUrl: string;
  readonly cvUrl: string;
  readonly cvFileName: string;
  readonly projects: readonly ProjectItem[];
  readonly capabilities: readonly CapabilityItem[];
  readonly trackRecord: readonly TrackRecordItem[];
  readonly principles: readonly PrincipleItem[];
}

export interface KnowledgeChunk {
  readonly id: string;
  readonly source: string;
  readonly title: string;
  readonly content: string;
  readonly tokens: readonly string[];
}

export interface RagIndex {
  readonly schemaVersion: number;
  readonly generatedAt: string;
  readonly totalChunks: number;
  readonly chunks: readonly KnowledgeChunk[];
}

export interface RetrievedChunk {
  readonly chunk: KnowledgeChunk;
  readonly score: number;
}

export interface ConversationTurn {
  readonly role: "user" | "assistant";
  readonly content: string;
}

export interface AssistantAnswer {
  readonly answer: string;
  readonly sources: readonly string[];
  readonly provider: string;
}
