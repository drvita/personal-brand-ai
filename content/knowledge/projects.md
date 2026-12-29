# Public AI Engineering Projects

## TalentFlow AI (`iqmx-interviews-ai`)
Multi-role AI interview and recruiting platform built with Service-Based Architecture. Features FastAPI, SQLAlchemy 2.0, Alembic, PostgreSQL with pgvector for semantic CV-to-vacancy matching, Next.js 16 portal, and a conversational Telegram agent (Diana) powered by LangGraph with PostgresSaver checkpoints and Redis debouncing.

## SpeakReady AI (`interview-coach-ai`)
Voice-first technical interview coach designed for Spanish-speaking engineers practicing interviews in English. Built with Next.js 16, TypeScript, Clean Architecture, Drizzle ORM (SQLite/PostgreSQL/MySQL), and a 3-agent pipeline (CV Analyzer, Voice-First Interviewer, Evaluator Coach with progressDelta). Supports Multi-LLM BYOK stored only in sessionStorage.

## Sakura Bistro (`python-agent-restaurants`)
Omnichannel AI agent harness built with Hexagonal Architecture, FastAPI, LangGraph, and SQLAlchemy 2.0. One core handles customer inquiries, semantic menu search, carts, and orders across WhatsApp Cloud API, Telegram Bot API, and a mobile-first Web Chat. Supports optional external MCP tool loading.

## Smart Surveillance (`traffic-model-telemetrics`)
Hybrid Edge + Central intelligent video surveillance platform. Edge clients filter motion and confirm humans locally with YOLO11n and SQLite WAL offline buffering. The Central plane runs FastAPI, Redis, PostgreSQL + pgvector, ONNX Runtime, a Next.js 16 SOC PWA for Human-in-the-Loop review, and a read-only MCP Server (`POST /mcp`).

## PulseBoard AI (`iqmx_fb_page_admin`)
AI-powered social analytics platform turning rolling 28-day social metrics into automated executive diagnostics and strategic AI reports. Built with Clean Architecture in FastAPI and Feature-Based Modular Next.js 16. Ships with 1-click Demo Mode and privacy-first BYOK for Gemini and OpenAI.

## Qwen3 Voice Studio (`AI_clone_voice`)
Local-first voice cloning and text-to-speech studio built as a 3-tier modular monolith with FastAPI, Qwen3-ASR-0.6B, and Qwen3-TTS-12Hz-1.7B-Base. Includes zero-GPU mock evaluation mode, anti-path-traversal storage guards, and strict import-linter architecture verification.
