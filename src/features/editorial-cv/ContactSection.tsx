import { ArrowUpRight, Briefcase, Mail, Rocket } from "lucide-react";
import type { ProfileData, SupportedLang } from "@/domain/entities/profile";
import { CvDownloadButton } from "./CvDownloadButton";
import { WindowChromeBar } from "./WindowChromeBar";

interface ContactSectionProps {
  profile: ProfileData;
  lang: SupportedLang;
}

const LABELS = {
  en: {
    eyebrow: "SYS.05 — CONTACT",
    heading: "Let's Build Production AI Together",
    trackATitle: "TRACK A · RECRUITING",
    trackAHeading: "Hiring for a Senior AI Engineer?",
    trackADesc:
      "Available for full-time remote roles or hybrid engagements in Mexico City. Review my CV or connect directly on LinkedIn and GitHub.",
    downloadCv: "Download CV (PDF)",
    trackBTitle: "TRACK B · B2B AI SYSTEMS",
    trackBHeading: "Need a Production AI System?",
    trackBDesc:
      "From custom LLM agents and RAG pipelines to Edge computer vision and MCP integrations—let's scope your project directly.",
    footerRight:
      "Apache 2.0 Portfolio · Zero Gradients · Built with Next.js & Hexagonal Architecture",
  },
  es: {
    eyebrow: "SYS.05 — CONTACTO",
    heading: "Construyamos IA en Producción Juntos",
    trackATitle: "TRACK A · RECLUTAMIENTO",
    trackAHeading: "¿Buscas un Senior AI Engineer?",
    trackADesc:
      "Disponible para posiciones remotas de tiempo completo o esquemas híbridos en Ciudad de México. Descarga mi CV o conéctate en LinkedIn y GitHub.",
    downloadCv: "Descargar CV (PDF)",
    trackBTitle: "TRACK B · PROYECTOS B2B",
    trackBHeading: "¿Necesitas un Sistema de IA en Producción?",
    trackBDesc:
      "Desde agentes LLM y pipelines RAG hasta visión por computadora en Edge e integraciones MCP — platiquemos tu proyecto directamente.",
    footerRight:
      "Portafolio Apache 2.0 · Cero Degradados · Hecho con Next.js y Arquitectura Hexagonal",
  },
} as const;

export function ContactSection({ profile, lang }: ContactSectionProps) {
  const t = LABELS[lang];

  return (
    <section id="contact" className="mx-auto max-w-6xl px-5 py-14 pb-20">
      <div className="mb-8">
        <p className="font-mono-tech text-[11px] font-medium uppercase tracking-wider text-[#0071E3]">
          {t.eyebrow}
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#1D1D1F] sm:text-3xl">
          {t.heading}
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="osx-window rounded-[14px] overflow-hidden">
          <WindowChromeBar title={t.trackATitle} />
          <div className="p-6 space-y-4">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0071E3]">
              <Briefcase className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#1D1D1F]">
                {t.trackAHeading}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#6E6E73]">
                {t.trackADesc}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <CvDownloadButton
                href={profile.cvUrl}
                fileName={profile.cvFileName}
                variant="primary"
                label={t.downloadCv}
              />
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[#D2D2D7] bg-white px-4 py-2.5 text-sm font-medium text-[#1D1D1F] hover:bg-[#FAFAFC] transition-colors"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[#D2D2D7] bg-white px-4 py-2.5 text-sm font-medium text-[#1D1D1F] hover:bg-[#FAFAFC] transition-colors"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="osx-window rounded-[14px] overflow-hidden">
          <WindowChromeBar title={t.trackBTitle} />
          <div className="p-6 space-y-4">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#15803D]">
              <Rocket className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#1D1D1F]">
                {t.trackBHeading}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#6E6E73]">
                {t.trackBDesc}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={`mailto:${profile.email}?subject=Production%20AI%20Project%20Inquiry`}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1D1D1F] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#333336] transition-colors"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{profile.email}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <footer className="mt-14 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#D2D2D7] pt-6 font-mono-tech text-[11px] text-[#6E6E73]">
        <span>© {new Date().getFullYear()} {profile.name} · {profile.role}</span>
        <span>{t.footerRight}</span>
      </footer>
    </section>
  );
}
