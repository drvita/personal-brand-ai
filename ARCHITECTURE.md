# ARCHITECTURE.md — Personal Brand AI (Interactive CV & Arcade Voice RAG)

> **Estado:** Arquitectura definida y aprobada. Implementación pendiente de carga de contenido real del CV.
> **Licencia:** Apache License 2.0.

---

## 1. Definición del Problema y Restricciones

### Problema de negocio
Un currículum estático en PDF o HTML plano no comunica de forma memorable la capacidad técnica ni la marca personal de un ingeniero. Se requiere una **página de perfil personal dinámica y editorial** que:
- Presente las secciones del CV mediante transiciones fluidas activadas por *scroll* (*scroll-driven storytelling*).
- Integre un **asistente virtual exclusivamente por voz** (sin caja de chat de texto principal), operado mediante un **botón físico estilo máquina arcade**: al presionarlo reproduce un saludo de asistencia, cambia de color para habilitar el micrófono y responde preguntas del visitante usando **RAG** sobre la información real del CV, experiencia, *skills* y certificaciones.
- Permita actualizar el conocimiento (nuevas *skills*, proyectos, certificaciones) **sin construir una UI de administración**, mediante archivos versionados en Git y variables de entorno para credenciales.

### Actores y flujos críticos
| Actor | Flujo principal |
| :--- | :--- |
| **Visitante / Reclutador** | Recorre el CV con transiciones por *scroll* en móvil o escritorio. |
| **Visitante / Reclutador** | Presiona el botón arcade, escucha el saludo, pregunta por voz y escucha la respuesta basada en RAG. |
| **Visitante (Accesibilidad)** | Activa el *toggle* opcional de subtítulos discretos durante la respuesta hablada. |
| **Propietario (Salvador)** | Agrega o edita archivos Markdown/YAML en `content/` y hace `git push` para reindexar y redesplegar automáticamente. |

### Restricciones reales
- **Despliegue inicial a costo \$0:** Vercel (plan Hobby gratuito, subdominio `*.vercel.app` con soporte para dominio propio futuro).
- **Sistema de archivos efímero (*serverless*):** No es viable persistir SQLite en disco local entre invocaciones en Vercel.
- **Repositorio público seguro:** Toda credencial (`API_KEY`, configuración de proveedor LLM/voz) vive exclusivamente en variables de entorno del servidor; el código fuente no expone secretos al navegador.
- **Sin UI de administración en v1:** La actualización de conocimiento ocurre vía Git + pipeline de build/redeploy.
- **Audio del navegador en v1:** Uso de Web Speech API (STT/TTS) en el cliente para mantener costo operativo en \$0, con opción de audio pregrabado para el saludo inicial.

---

## 2. Principios Rectores (Atributos de Calidad y *Trade-offs*)

| Principio | Decisión arquitectónica | *Trade-off* aceptado |
| :--- | :--- | :--- |
| **Simplicidad operativa (\$0)** | Git-as-CMS + índice RAG precalculado en `prebuild` (`static JSON`) embebido en Vercel. | Actualizar el CV requiere un `git push` y redeploy (~30–60 s) en lugar de edición en caliente. |
| **Flexibilidad y desacople** | Puertos e interfaces (`KnowledgeRepositoryPort`, `LLMProviderPort`, `VoicePort`) en `src/domain/`. | Mayor número de archivos pequeños e interfaces frente a un script monolítico. |
| **Seguridad por diseño** | Claves LLM solo en Route Handlers de servidor, validación estricta con Zod, *rate-limiting* básico y logs sin PII. | El navegador no llama directamente al LLM; siempre pasa por `/api/assistant/ask`. |
| **Diseño editorial y accesibilidad** | Estética plana sin degradados (*Swiss Editorial + Tactile Arcade*), soporte `prefers-reduced-motion` y subtítulos opcionales. | Animaciones de *scroll* contenidas y respetuosas con el rendimiento (CLS/INP) en lugar de efectos pesados 3D/WebGL. |

---

## 3. Estilo Arquitectónico

### Nivel Macro: Monolito Modular Full-Stack Serverless
Una única aplicación Next.js App Router desplegada en Vercel sirve tanto la UI editorial como los Route Handlers del servidor (`/api/assistant/ask`, `/api/health`).
- **Alternativas descartadas:**
  - *GitHub Pages puro:* Solo sirve archivos estáticos; obligaría a operar un segundo backend externo para proteger las API keys del LLM.
  - *AWS S3 + CloudFront + Lambda:* Capa gratuita atractiva, pero introduce complejidad excesiva de IaC (IAM, CORS, invalidaciones, OpenNext/SST) para una v1.
  - *Microservicios + DB vectorial externa:* Costo y mantenimiento innecesarios para un único CV personal de baja concurrencia.

### Nivel Interno: Arquitectura Hexagonal (*Ports & Adapters*) + UI *Feature-Based*
```text
src/
├── domain/                 # Entidades puras, máquina de estados del botón arcade y puertos (interfaces)
├── application/            # Casos de uso (orquestación pura sin imports de Next.js ni SDKs)
├── infrastructure/         # Adaptadores concretos (FS/YAML, índice JSON RAG, LLM Mock/Gemini/OpenAI, Web Speech)
├── features/               # Módulos UI por capacidad (editorial-cv/, arcade-assistant/)
├── app/                    # Next.js App Router (páginas, layout y Route Handlers HTTP)
└── generated/              # Artefacto rag-index.json generado en prebuild (ignorado en Git)
content/                    # Fuente de verdad pública del CV en Markdown/YAML
scripts/                    # CLI de validación e indexación RAG (build-rag-index.ts)
```

---

## 4. Stack, Paradigma, SOLID y Patrones

### Stack tecnológico
- **Framework:** Next.js (App Router) + TypeScript (`strict: true`)
- **Estilos:** Tailwind CSS (tokens planos y cero degradados)
- **Validación de esquemas:** Zod (tanto para archivos en `content/` como para contratos HTTP)
- **Índice RAG (v1):** Artefacto JSON generado en `prebuild` (`scripts/build-rag-index.ts`) con recuperación léxica determinística BM25/TF-IDF como fallback gratuito (\$0) y soporte opcional de embeddings cuando se configure `EMBEDDING_API_KEY`.
- **LLM (servidor):** `MockLLMProvider` por defecto en desarrollo/clonación pública; adaptadores `GeminiLLMProvider` y `OpenAILLMProvider` seleccionables por `LLM_PROVIDER`.
- **Voz (cliente):** Web Speech API (`SpeechRecognition` + `SpeechSynthesis`) detrás de `VoicePort`, con soporte opcional de archivo de audio estático para el saludo inicial.
- **Calidad y pruebas:** Vitest, ESLint, `tsc --noEmit`, `dependency-cruiser`.

### Paradigma por capa
- **`domain/` y `application/`:** TypeScript puro con tipos inmutables, contratos explícitos (interfaces) e inyección de dependencias por constructor/fábrica.
- **`features/` y `app/`:** Programación funcional y composición de componentes React (Server Components por defecto; `'use client'` acotado a transiciones de *scroll* y botón arcade).

### SOLID aterrizado
- **S (Single Responsibility):** Cada caso de uso resuelve un flujo (`GetProfileUseCase`, `BuildKnowledgeIndexUseCase`, `AskAssistantUseCase`); la lectura de YAML, el *chunking*, la recuperación RAG y la síntesis de voz viven en módulos separados.
- **O (Open/Closed):** Agregar un nuevo proveedor LLM (ej. Anthropic/OpenRouter) o un adaptador de DB remota (Neon `pgvector` / Turso) no modifica `domain/` ni `application/`.
- **L (Liskov Substitution):** `MockLLMProvider`, `GeminiLLMProvider` y `OpenAILLMProvider` cumplen exactamente el contrato `LLMProviderPort` (incluyendo respuestas estructuradas y límites de longitud para audio).
- **I (Interface Segregation):** Puertos pequeños y focalizados (`KnowledgeRepositoryPort`, `RetrieverPort`, `LLMProviderPort`, `VoicePort`) en lugar de un servicio monolítico.
- **D (Dependency Inversion):** `application/` y `infrastructure/` dependen de los puertos en `src/domain/`, nunca al revés.

### Patrones aplicados
- **Repository:** `KnowledgeRepositoryPort` abstrae el origen de los fragmentos del CV (`StaticJsonKnowledgeRepository` hoy; `PgVectorKnowledgeRepository` o `TursoKnowledgeRepository` mañana).
- **Adapter:** Envuelve SDKs de LLM, parser de Markdown/YAML y Web Speech API.
- **Strategy:** Selección intercambiable de estrategia de recuperación (`HybridLexicalRetriever` BM25/TF-IDF vs. similitud coseno con embeddings) y de proveedor LLM por variables de entorno.
- **Explicit State Machine:** El botón arcade opera con transiciones estrictas e inequívocas:
  `IDLE -> GREETING -> LISTENING -> THINKING -> SPEAKING -> IDLE` (con rama de recuperación `ERROR -> IDLE`).
- **DTO / Schema Boundary:** Todo contenido de `content/` y toda petición/respuesta HTTP pasa por validación Zod.

### Evolución de esquema de datos y migraciones reversibles
Aunque v1 no usa base de datos relacional:
- El esquema del contenido en `content/` incluye un campo `schemaVersion` validado en *build time* por Zod. Si una edición rompe el contrato, el build de Vercel falla de forma segura y mantiene activo el despliegue anterior (*atomic immutable deployments* = rollback en 1 clic desde Vercel o `git revert`).
- Si en v2 se adopta **Camino B** (Neon Postgres + `pgvector` o Turso/libSQL) para ingesta por API sin redeploy, se aplicará *Expand & Contract* mediante migraciones versionadas en un nuevo adaptador de infraestructura sin alterar los casos de uso.

---

## 5. Calidad Evolutiva (Fitness Functions) y Cloud-Ready (12-Factor)

### Fitness Functions automatizables
| Métrica / Regla | Herramienta | Umbral objetivo |
| :--- | :--- | :--- |
| Fronteras hexagonales | `dependency-cruiser` | `0` violaciones (`domain` sin imports externos; `application` sin `infrastructure`/`app`/`features`) |
| Dependencias circulares | `dependency-cruiser` | `cycles = 0` |
| Balance Abstracción vs. Inestabilidad (`A/I/D`) | Revisión arquitectónica / `dependency-cruiser` | `D <= 0.30` en `domain/`, `D <= 0.35` en `application/`, alerta si `D > 0.50` |
| Tipado estricto | `tsc --noEmit` | `0` errores |
| Linting | `eslint` | `0` errores |
| Pruebas unitarias de negocio y RAG | `vitest` | Cobertura alta en `domain/`, `application/` y `HybridLexicalRetriever` |
| Build de producción | `next build` (incluye `prebuild` RAG) | `exit code 0` |

Donde:
- `I = Ce / (Ca + Ce)` (inestabilidad)
- `A = Na / Nc` (abstracción)
- `D = |A + I - 1|` (distancia a la secuencia principal)

### Principios Cloud-Ready (12-Factor)
- **Configuración por entorno:** `.env.example` documenta `LLM_PROVIDER`, `GEMINI_API_KEY`, `OPENAI_API_KEY`, `EMBEDDING_API_KEY`, `ASSISTANT_GREETING_TEXT`, `ASSISTANT_MAX_RESPONSE_CHARS`, `NEXT_PUBLIC_SITE_URL`, `RATE_LIMIT_MAX_PER_MIN`.
- **Procesos *stateless*:** Los Route Handlers no guardan sesiones ni archivos en disco local.
- **Health check real:** `GET /api/health` reporta estado del servicio, versión del índice RAG cargado, número de fragmentos y proveedor LLM activo (sin exponer secretos).
- **Observabilidad segura:** Logs JSON estructurados a `stdout` sin almacenar audio crudo, transcripciones completas con PII ni valores de API keys.
- **Protección de abuso:** Límite de longitud de pregunta (Zod), *rate-limiting* ligero por IP en memoria con interfaz `RateLimiterPort` (fácil de migrar a Upstash Redis si aumenta el tráfico).

---

## 6. Diagramas C4 y de Secuencia (Mermaid)

### C4 Nivel 1: Contexto del Sistema
```mermaid
flowchart TB
    visitor["Visitante o Reclutador (Navegador con Mic/Audio)"]
    owner["Propietario (Actualizaciones via Git)"]
    system["Personal Brand AI (CV Editorial + Asistente Voz RAG)"]
    llm["Proveedor LLM Externo (Gemini / OpenAI / Mock)"]
    git["Repositorio Git + Vercel Build Pipeline"]

    visitor -->|"Recorre CV con scroll y habla al boton arcade"| system
    owner -->|"Edita Markdown/YAML y ejecuta git push"| git
    git -->|"Prebuild RAG y despliegue serverless"| system
    system -->|"Consulta prompt acotado con chunks del CV"| llm
```

### C4 Nivel 2: Contenedores
```mermaid
flowchart TB
    subgraph Client["Navegador del Visitante"]
        ui["UI Editorial CV (Scroll-Driven)"]
        arcade["Boton Arcade y Web Speech API (STT/TTS)"]
    end

    subgraph Vercel["Vercel Serverless (Monolito Modular Next.js)"]
        pages["Server Components (Renderizado del CV)"]
        api["Route Handlers (/api/assistant/ask y /api/health)"]
        index["Indice RAG Estatico (rag-index.json en memoria)"]
    end

    subgraph Repo["GitHub + Build Time"]
        content["Archivos content/ (Markdown y YAML)"]
        cli["Script prebuild (build-rag-index.ts)"]
    end

    ext_llm["API LLM Externa (Solo servidor)"]

    ui --> pages
    arcade -->|"POST pregunta transcrita"| api
    api --> index
    api -->|"Respuesta breve para voz"| ext_llm
    content --> cli
    cli -->|"Genera artefacto validado"| index
```

### C4 Nivel 3: Componentes Hexagonales y Dirección de Dependencias
```mermaid
flowchart LR
    app["src/app y src/features (UI + Route Handlers)"]
    infra["src/infrastructure (Adaptadores concretos)"]
    usecases["src/application (Casos de uso)"]
    domain["src/domain (Entidades, Estado y Puertos)"]

    app --> usecases
    app --> infra
    infra --> domain
    usecases --> domain
```

### Secuencia 1: Pregunta por Voz con Botón Arcade (RAG)
```mermaid
sequenceDiagram
    actor U as Visitante
    participant B as Boton Arcade (UI)
    participant V as BrowserVoiceAdapter (STT/TTS)
    participant API as POST /api/assistant/ask
    participant UC as AskAssistantUseCase
    participant R as StaticJsonKnowledgeRepository
    participant L as LLMProviderPort

    U->>B: Presiona boton arcade (IDLE -> GREETING)
    B->>V: Reproduce saludo de asistencia
    V-->>B: Saludo finalizado (GREETING -> LISTENING)
    U->>V: Habla su pregunta por microfono
    V-->>B: Texto transcrito (LISTENING -> THINKING)
    B->>API: Envia { question, locale }
    API->>UC: Ejecuta consulta validada con Zod
    UC->>R: Recupera top-k chunks relevantes (BM25 o Embeddings)
    R-->>UC: Fragmentos del CV
    UC->>L: Genera respuesta corta y conversacional basada en chunks
    L-->>UC: Respuesta + fuentes internas
    UC-->>API: DTO AssistantAnswer
    API-->>B: 200 OK JSON
    B->>V: Lee respuesta en voz alta (THINKING -> SPEAKING)
    V-->>B: Audio finalizado (SPEAKING -> IDLE)
```

### Secuencia 2: Actualización de Conocimiento sin UI (Git Push → Redeploy)
```mermaid
sequenceDiagram
    actor O as Propietario
    participant G as GitHub Repo (content/)
    participant P as Vercel Prebuild (build-rag-index.ts)
    participant Z as Zod Schema Validator
    participant A as Artefacto rag-index.json
    participant V as Vercel Runtime

    O->>G: Agrega/edita Markdown o YAML y hace git push
    G->>P: Dispara build automatico
    P->>Z: Valida estructura y schemaVersion de content/
    alt Esquema valido
        Z-->>P: Contenido aprobado
        P->>A: Chunking + BM25 (y embeddings si hay API key)
        A->>V: Publica despliegue atomico nuevo
    else Esquema invalido
        Z-->>P: Error de validacion (aborta build)
        P-->>O: Mantiene despliegue previo activo
    end
```

---

## 7. Identidad Visual (Plana, Cero Degradados)

7.ª identidad visual diferenciada del portafolio: **Swiss Editorial + Tactile Arcade**.
- **Regla estricta:** Cero degradados (`linear-gradient`, `radial-gradient`, etc.); toda profundidad se construye con bordes definidos (`1px`/`2px`) y sombras sólidas desplazadas tipo *hard bevel*.

| Token | Hex | Uso |
| :--- | :--- | :--- |
| `--canvas` | `#F4F3EE` | Fondo cálido papel editorial |
| `--surface` | `#FFFFFF` | Tarjetas de experiencia, proyectos y certificaciones |
| `--border` | `#18181B` / `#D4D4D8` | Contornos editoriales y divisiones finas |
| `--ink` | `#141414` | Tipografía principal |
| `--muted` | `#52525B` | Metadatos, fechas y notas secundarias |
| `--accent` | `#2563EB` | Acento editorial y enlaces activos |

### Estados sólidos del Botón Arcade
| Estado FSM | Hex | Comportamiento visual |
| :--- | :--- | :--- |
| `IDLE` | `#E11D48` | Rojo arcade en reposo, sombra sólida tipo bisel físico |
| `GREETING` / `SPEAKING` | `#D97706` | Ámbar sólido mientras el asistente habla |
| `LISTENING` | `#16A34A` | Verde sólido con micrófono activo |
| `THINKING` | `#2563EB` | Azul sólido mientras consulta RAG/LLM |
| `ERROR` | `#71717A` | Gris neutro con recuperación automática o reintento por toque |

---

## Puente al Harness Agéntico y Versionado
- Protocolo operativo: `./AGENTS.md` y `./.agents/rules/harness-protocol.md`
- Memoria de trabajo y SPECs (ignorada en Git): `02-docs/INDEX.md`
- Registro de versiones (Keep a Changelog 1.1.0): `./CHANGELOG.md`
