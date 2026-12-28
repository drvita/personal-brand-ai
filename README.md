# Personal Brand AI — Interactive CV & Arcade Voice RAG

> **Estado:** Arquitectura, harness agéntico y especificaciones listas. Implementación en pausa hasta cargar el contenido definitivo del perfil.

Página de marca personal y CV interactivo diseñada para desplegarse a **costo \$0 en Vercel (Hobby)**, combinando un recorrido editorial activado por *scroll* con un **asistente virtual operado únicamente por voz** mediante un botón físico estilo máquina arcade respaldado por **RAG**.

## Características principales (Planificadas)

- **CV Editorial *Scroll-Driven*:** Transiciones entre secciones del perfil mediante *scroll*, respetando `prefers-reduced-motion` y rendimiento móvil.
- **Botón Arcade de Voz (sin chat de texto):** Al presionarlo reproduce un saludo de asistencia, cambia de color según su máquina de estados (`IDLE → GREETING → LISTENING → THINKING → SPEAKING`) y responde preguntas sobre el CV con Web Speech API del navegador.
- **RAG sin UI de administración (Git-as-CMS):** Toda la información vive en `content/` (Markdown/YAML). Al hacer `git push`, un script `prebuild` valida con Zod e indexa el contenido en un artefacto estático embebido en Vercel (BM25/TF-IDF gratuito por defecto; embeddings opcionales).
- **Arquitectura Hexagonal (*Ports & Adapters*):** Núcleo de dominio desacoplado de Next.js, del repositorio de conocimiento (`StaticJsonKnowledgeRepository` hoy → Neon `pgvector` / Turso mañana) y del proveedor de IA (`Mock`, `Gemini`, `OpenAI`).
- **Identidad visual propia (sin degradados):** Paleta plana *Swiss Editorial + Tactile Arcade* (`#F4F3EE` / `#FFFFFF` / `#141414` / `#2563EB` + botón arcade sólido).

## Documentación

- [ARCHITECTURE.md](./ARCHITECTURE.md) — Diseño Problem-First, capas hexagonales, diagramas C4/secuencia, Fitness Functions y directrices visuales.
- [CHANGELOG.md](./CHANGELOG.md) — Historial de cambios bajo Keep a Changelog 1.1.0.
- [AGENTS.md](./AGENTS.md) — Punto de entrada para agentes de desarrollo.

## Variables de entorno (Referencia)

| Variable | Requerida | Descripción |
| :--- | :--- | :--- |
| `LLM_PROVIDER` | No (`mock`) | Proveedor de respuestas del asistente: `mock`, `gemini` o `openai`. |
| `GEMINI_API_KEY` | Si usa Gemini | API key del servidor para Gemini. |
| `OPENAI_API_KEY` | Si usa OpenAI | API key del servidor para OpenAI. |
| `EMBEDDING_API_KEY` | No | Opcional; si se omite, el RAG usa recuperación léxica BM25/TF-IDF gratuita. |
| `ASSISTANT_GREETING_TEXT` | No | Texto de saludo inicial del botón arcade. |
| `NEXT_PUBLIC_SITE_URL` | No | URL pública del sitio en Vercel o dominio propio. |

## Flujo de actualización del CV (sin UI)

1. Editar o agregar archivos Markdown/YAML en `content/`.
2. Ejecutar `git commit` y `git push` a la rama principal.
3. Vercel ejecuta `prebuild`, valida los esquemas con Zod, reconstruye el índice RAG y despliega de forma atómica.

## Licencia

Distribuido bajo la licencia [Apache License 2.0](./LICENSE).
