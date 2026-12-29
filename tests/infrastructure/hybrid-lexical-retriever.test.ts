import { describe, expect, it } from "vitest";
import type { KnowledgeChunk } from "@/domain/entities/profile";
import {
  HybridLexicalRetriever,
  tokenizeText,
} from "@/infrastructure/rag/hybrid-lexical-retriever";

describe("HybridLexicalRetriever", () => {
  const chunks: KnowledgeChunk[] = [
    {
      id: "c1",
      source: "test",
      title: "Smart Surveillance Edge Vision",
      content: "YOLO11n and ONNX Runtime for hybrid Edge and Central HITL video monitoring.",
      tokens: tokenizeText("Smart Surveillance Edge Vision YOLO11n ONNX Runtime hybrid Edge Central HITL video monitoring"),
    },
    {
      id: "c2",
      source: "test",
      title: "TalentFlow AI Interviews",
      content: "Multi-role recruiting platform using FastAPI, LangGraph, and pgvector semantic matching.",
      tokens: tokenizeText("TalentFlow AI Interviews Multi-role recruiting platform FastAPI LangGraph pgvector semantic matching"),
    },
  ];

  it("ranks the most relevant project chunk first", () => {
    const retriever = new HybridLexicalRetriever();
    const results = retriever.retrieve("Tell me about your Edge YOLO computer vision", chunks, 2);

    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.chunk.id).toBe("c1");
  });

  it("handles Spanish queries with accents cleanly", () => {
    const tokens = tokenizeText("¿Cuál es tu experiencia con búsqueda semántica?");
    expect(tokens).toContain("experiencia");
    expect(tokens).toContain("busqueda");
    expect(tokens).toContain("semantica");
  });
});
