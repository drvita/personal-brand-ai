---
name: architecture-reviewer
description: >-
  Orchestrates the Spec-Driven development cycle (ARCHITECTURE.md discovery -> Triage -> Spec ->
  Builder -> Independent Reviewers -> Evaluator up to 3 attempts) for personal-brand-ai.
---

# Architecture Reviewer — Personal Brand AI

## Paso 0: Descubrimiento y Triage
1. Lee `ARCHITECTURE.md` en la raíz del repositorio.
2. Lee `02-docs/INDEX.md` y solo los nodos relevantes (`servicios/web-app.md`, `contratos/rag-and-voice.md`).
3. Clasifica la tarea como **Sencilla** o **Compleja** según `.agents/rules/harness-protocol.md`.

## Paso 1: Especificación
Crea o actualiza `02-docs/specs/SPEC-XXX-slug/spec.md` partiendo de `02-docs/specs/_TEMPLATE/spec.md` con alcance, contratos afectados y criterios de aceptación verificables.

## Paso 2: Builder y Validaciones Técnicas
Implementa respetando:
- `src/domain/` sin imports de Next.js, React, `fs` ni SDKs de terceros.
- `src/application/` dependiendo únicamente de `src/domain/`.
- Identidad visual plana **Swiss Editorial + Tactile Arcade** (cero degradados).
- Secretos exclusivamente en variables de entorno del servidor.

Ejecuta (una vez inicializado el scaffold en `SPEC-001`):
```bash
npm run lint
npm run typecheck
npm run dep:check
npm test
npm run build
```
Si hay servidor local levantado, verifica `GET /api/health`.

## Paso 3: Revisores Independientes
1. **Seguridad y Arquitectura (`research`, solo lectura):**
   - Audita fronteras hexagonales (`dependency-cruiser`), `cycles = 0`, validación Zod en `content/` y API, ausencia de API keys en bundle cliente y logs libres de PII.
   - Guarda dictamen en `review-seguridad.md`.
2. **UX/UI (`browser`, cuando aplique a UI):**
   - Con `LLM_PROVIDER=mock`, prueba desktop (`1280x800`) y móvil (`390x844`).
   - Verifica cero degradados, transiciones de *scroll*, `prefers-reduced-motion` y máquina de estados del botón arcade + *toggle* de subtítulos.
   - Guarda dictamen en `review-ux-ui.md`.

## Paso 4: Evaluador (máx. 3 intentos)
- Registra el veredicto en `02-docs/specs/SPEC-XXX-slug/evaluacion.md`.
- Si aprueba: verifica `git status --short` (sin `02-docs/`, `.env*` ni `src/generated/`), haz un **Conventional Commit** atómico y registra el hash.
- Si falla en el 3.er intento: detente y escala al Ingeniero con el diagnóstico exacto.
