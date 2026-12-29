import { ArrowUpRight } from "lucide-react";
import type { ProjectItem, SupportedLang } from "@/domain/entities/profile";
import { WindowChromeBar } from "./WindowChromeBar";

interface ProofOfWorkGridProps {
  projects: readonly ProjectItem[];
  lang: SupportedLang;
}

const LABELS = {
  en: {
    eyebrow: "SYS.02 — VERIFIED PROOF OF WORK",
    heading: "6 Public Production-Ready AI Systems",
    subtitle:
      "Every skill claimed on this page is backed by an open-source Apache 2.0 repository with demo modes and automated quality gates.",
    viewRepo: "View Repository",
  },
  es: {
    eyebrow: "SYS.02 — EVIDENCIA COMPROBABLE",
    heading: "6 Sistemas Públicos de IA Listos para Producción",
    subtitle:
      "Cada habilidad declarada está respaldada por un repositorio abierto Apache 2.0 con modo demo y quality gates automatizados.",
    viewRepo: "Ver Repositorio",
  },
} as const;

export function ProofOfWorkGrid({ projects, lang }: ProofOfWorkGridProps) {
  const t = LABELS[lang];

  return (
    <section id="proof-of-work" className="mx-auto max-w-6xl px-5 py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-wider text-[#0071E3]">
            {t.eyebrow}
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#1D1D1F] sm:text-3xl">
            {t.heading}
          </h2>
        </div>
        <p className="max-w-md text-sm text-[#6E6E73]">{t.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <article
            key={project.id}
            className="osx-window osx-window-interactive flex flex-col rounded-[14px] overflow-hidden"
          >
            <WindowChromeBar title={`${project.id} · ${project.architecture}`} />
            <div className="flex flex-1 flex-col p-5 gap-4">
              <div>
                <h3 className="text-lg font-semibold text-[#1D1D1F]">
                  {project.title}
                </h3>
                <p className="text-xs font-medium text-[#0071E3] mt-0.5">
                  {project.subtitle}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-[#424245] flex-1">
                {project.outcome}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-[#E5E5EA] bg-[#F5F5F7] px-2.5 py-0.5 font-mono-tech text-[10px] font-medium text-[#424245]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 pt-2 border-t border-[#E5E5EA] text-xs font-semibold text-[#0071E3] hover:text-[#0062C4]"
              >
                <span>{t.viewRepo}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
