import { NextResponse } from "next/server";
import { getKnowledgeRepository } from "@/infrastructure/container";

export async function GET() {
  const index = await getKnowledgeRepository().getRagIndex();
  const provider = (process.env.LLM_PROVIDER ?? "mock").toLowerCase();

  return NextResponse.json({
    status: "ok",
    ragIndexVersion: index.schemaVersion,
    totalChunks: index.totalChunks,
    llmProvider: provider,
  });
}
