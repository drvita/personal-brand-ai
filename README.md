# Personal Brand AI — Interactive CV & Voice RAG Landing Page

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-0F766E.svg)](LICENSE)

Interactive personal brand landing page and verifiable portfolio for **Salvador González — Senior AI Engineer & Systems Architect**, designed for **\$0 serverless hosting on Vercel (Hobby)**.

Features a clean **post-2000s desktop aesthetic** (zero gradients, zero third-party logos), a reusable **Profile Avatar**, downloadable **CV PDF**, **6 verifiable public AI repositories**, and a **voice-first RAG assistant** backed by a Git-as-CMS static index.

## Key Features

- **Hexagonal Architecture (*Ports & Adapters*):** Pure `src/domain/` and `src/application/` layers decoupled from Next.js, enforced automatically by `dependency-cruiser`.
- **Voice RAG Console (`IDLE → GREETING → LISTENING → THINKING → SPEAKING`):** Tactile push-to-talk button powered by Web Speech API (with sample-prompt fallback for browsers without mic permissions) and accessible `aria-live` subtitles toggle.
- **Git-as-CMS RAG (`prebuild`):** Edit `content/profile.json` or `content/knowledge/*.md` and push — `scripts/build-rag-index.ts` validates with Zod and rebuilds `src/generated/rag-index.json` using deterministic BM25 lexical retrieval (`\$0`, no database required).
- **Multi-LLM Support:** Runs in `mock` mode out of the box (grounded directly in retrieved CV chunks); switch to `gemini` or `openai` via server-only environment variables.
- **Reusable Modular Components:** `ProfileAvatar`, `CvDownloadButton`, `WindowChromeBar`, `ProofOfWorkGrid`, `CapabilitiesGrid`, `TrackRecordSection`, `ContactSection`, and `VoiceConsoleWindow`.

## Quickstart

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Quality Gates (Fitness Functions)

```bash
npm run prebuild   # Validate content/ with Zod and generate src/generated/rag-index.json
npm run typecheck  # Strict TypeScript (tsc --noEmit)
npm run lint       # ESLint (Next.js + React 19 rules)
npm run dep:check  # dependency-cruiser (0 violations, 0 cycles)
npm test           # Vitest unit tests
npm run build      # Production Next.js build
```

## Updating Content (No Admin UI)

1. Edit `content/profile.json` or add Markdown files under `content/knowledge/`.
2. Replace `public/cv/Salvador_Gonzalez_AI_Engineer_CV.pdf` or `public/images/salvador-profile.png` when needed.
3. Commit and push — Vercel runs `prebuild`, validates schemas, rebuilds the RAG index, and deploys atomically.

## Environment Variables

See [`.env.example`](.env.example): `LLM_PROVIDER` (`mock` | `gemini` | `openai`), `GEMINI_API_KEY`, `OPENAI_API_KEY`, `ASSISTANT_MAX_RESPONSE_CHARS`, `RATE_LIMIT_MAX_PER_MIN`, `NEXT_PUBLIC_SITE_URL`.

## Documentation & License

- Architecture Blueprint: [ARCHITECTURE.md](./ARCHITECTURE.md)
- Changelog: [CHANGELOG.md](./CHANGELOG.md)
- Licensed under [Apache License 2.0](./LICENSE).
