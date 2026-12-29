import fs from "node:fs";
import path from "node:path";
import type { KnowledgeChunk, RagIndex } from "../src/domain/entities/profile";
import { profileSchema, ragIndexSchema } from "../src/infrastructure/content/schemas";
import { tokenizeText } from "../src/infrastructure/rag/hybrid-lexical-retriever";

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "content");
const KNOWLEDGE_DIR = path.join(CONTENT_DIR, "knowledge");
const OUTPUT_DIR = path.join(ROOT, "src", "generated");
const OUTPUT_FILE = path.join(OUTPUT_DIR, "rag-index.json");

function chunkMarkdown(fileName: string, raw: string): KnowledgeChunk[] {
  const sections = raw.split(/\n(?=##\s)/);
  const chunks: KnowledgeChunk[] = [];

  for (let i = 0; i < sections.length; i += 1) {
    const section = sections[i]?.trim();
    if (!section) continue;

    const lines = section.split("\n");
    const firstLine = lines[0]?.trim() ?? fileName;
    const isHeading = firstLine.startsWith("#");
    const title = isHeading ? firstLine.replace(/^#+\s*/, "").trim() : fileName;
    const body = (isHeading ? lines.slice(1).join("\n") : section).trim();
    if (!body) continue;

    chunks.push({
      id: `${fileName.replace(/\.md$/, "")}-${i + 1}`,
      source: `knowledge/${fileName}`,
      title,
      content: body,
      tokens: tokenizeText(`${title} ${body}`),
    });
  }

  return chunks;
}

function main(): void {
  const profilePath = path.join(CONTENT_DIR, "profile.json");
  const profileRaw = JSON.parse(fs.readFileSync(profilePath, "utf8"));
  const profile = profileSchema.parse(profileRaw);

  const profileEsPath = path.join(CONTENT_DIR, "profile.es.json");
  if (fs.existsSync(profileEsPath)) {
    const profileEsRaw = JSON.parse(fs.readFileSync(profileEsPath, "utf8"));
    profileSchema.parse(profileEsRaw);
  }

  const chunks: KnowledgeChunk[] = [];

  if (fs.existsSync(KNOWLEDGE_DIR)) {
    const files = fs
      .readdirSync(KNOWLEDGE_DIR)
      .filter((name) => name.endsWith(".md"))
      .sort();

    for (const file of files) {
      const content = fs.readFileSync(path.join(KNOWLEDGE_DIR, file), "utf8");
      chunks.push(...chunkMarkdown(file, content));
    }
  }

  for (const project of profile.projects) {
    const body = `${project.title} (${project.subtitle}): ${project.outcome} Architecture: ${project.architecture}. Stack: ${project.stack.join(", ")}. Repository: ${project.repoUrl}.`;
    chunks.push({
      id: `project-${project.id.toLowerCase()}`,
      source: "content/profile.json",
      title: `${project.id} ${project.title}`,
      content: body,
      tokens: tokenizeText(`${project.title} ${project.subtitle} ${body}`),
    });
  }

  const index: RagIndex = ragIndexSchema.parse({
    schemaVersion: profile.schemaVersion,
    generatedAt: new Date().toISOString(),
    totalChunks: chunks.length,
    chunks,
  });

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(index, null, 2), "utf8");
  console.log(`[build-rag-index] Indexed ${index.totalChunks} chunks -> src/generated/rag-index.json`);
}

main();
