# Harness Protocol — Personal Brand AI

Este repositorio opera bajo el protocolo de **Fábrica de Desarrollo Agéntica**.

## 1. Lectura de Arquitectura y Navegación de Memoria
1. Lee primero [ARCHITECTURE.md](../../ARCHITECTURE.md) (Arquitectura Hexagonal + Feature-Based UI en Next.js App Router serverless).
2. Consulta `02-docs/INDEX.md` (ignorado en Git) y abre únicamente los nodos necesarios.

## 2. Triage Inicial
- **Tarea Sencilla** (1–2 archivos, copy, ajustes menores en `content/` sin cambios de esquema ni flujos UI): ejecución directa + validación técnica (`lint`, `typecheck`, `test` si aplica).
- **Tarea Compleja** (múltiples capas, esquema de `content/`, motor RAG, adaptadores LLM/voz, Route Handlers o flujos UI/scroll/arcade): activa `.agents/skills/architecture-reviewer/SKILL.md`.

## 3. Ciclo para Tareas Complejas
1. **Spec:** Abrir o actualizar `02-docs/specs/SPEC-XXX-slug/spec.md`.
2. **Builder:** Implementar respetando fronteras Hexagonales (`src/domain/` puro) y ejecutar validaciones (`npm run lint`, `npm run typecheck`, `npm run dep:check`, `npm test`, `npm run build`).
3. **Revisores Independientes:**
   - Subagente `research` (solo lectura): audita fronteras hexagonales, validación Zod, ausencia de secretos/PII en logs y cliente, y manejo de errores.
   - Subagente `browser`: valida UI plana (cero degradados), transiciones de *scroll*, accesibilidad y estados del botón arcade en `390x844` y `1280x800` usando `LLM_PROVIDER=mock`.
4. **Evaluador (máx. 3 intentos):**
   - Si aprueba sin errores: verificar `git status --short` (excluyendo `02-docs/`, `.env*`, `src/generated/`), crear un **Conventional Commit** atómico solo con los archivos del SPEC y registrar el hash en `evaluacion.md`.
   - Si falla en el 3.er intento: detener y escalar al Ingeniero sin hacer commit.
