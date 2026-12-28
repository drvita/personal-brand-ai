# AGENTS.md — Personal Brand AI

- Dirígete al usuario como **Ingeniero**.
- Apégate estrictamente a las buenas prácticas de ingeniería, tipado estricto y cero degradados visuales.
- **Fuente de verdad arquitectónica:** Lee [ARCHITECTURE.md](./ARCHITECTURE.md) (Arquitectura Hexagonal + Feature-Based UI en Next.js App Router para Vercel \$0).
- **Memoria del proyecto (ignorada en Git):** Consulta `02-docs/INDEX.md` y abre únicamente los nodos necesarios para la tarea actual.
- **Protocolo operativo:** Sigue [harness-protocol.md](./.agents/rules/harness-protocol.md).

## Entorno y Estado Actual
- **Estado:** Arquitectura, harness y SPECs (`SPEC-001` a `SPEC-005`) listos en `02-docs/specs/`. **No iniciar código hasta que el Ingeniero confirme el contenido inicial o autorice arrancar `SPEC-001`.**
- **Stack objetivo:** Node.js 20+, Next.js (App Router), TypeScript strict, Tailwind CSS, Zod, Vitest, `dependency-cruiser`.
- **Despliegue:** Vercel Hobby (\$0) con índice RAG estático generado en `prebuild` desde `content/`.
- **Licencia:** Apache License 2.0.
