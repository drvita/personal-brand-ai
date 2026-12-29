import { z } from "zod";

export const projectItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  outcome: z.string().min(1),
  architecture: z.string().min(1),
  stack: z.array(z.string().min(1)).min(1),
  repoUrl: z.string().url(),
});

export const capabilityItemSchema = z.object({
  index: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
});

export const trackRecordItemSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  detail: z.string().min(1),
});

export const principleItemSchema = z.object({
  index: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
});

export const profileSchema = z.object({
  schemaVersion: z.number().int().positive(),
  name: z.string().min(1),
  shortMark: z.string().min(1),
  role: z.string().min(1),
  eyebrow: z.string().min(1),
  headline: z.string().min(1),
  summary: z.string().min(1),
  location: z.string().min(1),
  availability: z.string().min(1),
  email: z.string().email(),
  linkedinUrl: z.string().url(),
  githubUrl: z.string().url(),
  avatarUrl: z.string().min(1),
  cvUrl: z.string().min(1),
  cvFileName: z.string().min(1),
  projects: z.array(projectItemSchema).min(1),
  capabilities: z.array(capabilityItemSchema).min(1),
  trackRecord: z.array(trackRecordItemSchema).min(1),
  principles: z.array(principleItemSchema).min(1),
});

export const knowledgeChunkSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  title: z.string().min(1),
  content: z.string().min(1),
  tokens: z.array(z.string()),
});

export const ragIndexSchema = z.object({
  schemaVersion: z.number().int().positive(),
  generatedAt: z.string().min(1),
  totalChunks: z.number().int().nonnegative(),
  chunks: z.array(knowledgeChunkSchema),
});

export const conversationTurnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(400),
});

export const askRequestSchema = z.object({
  question: z.string().trim().min(2).max(400),
  locale: z.string().trim().min(2).max(16).optional(),
  history: z.array(conversationTurnSchema).max(6).optional(),
});
