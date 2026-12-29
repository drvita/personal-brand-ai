import { ArrowDownRight } from "lucide-react";
import type { ProfileData, SupportedLang } from "@/domain/entities/profile";
import { VoiceConsoleWindow } from "@/features/arcade-assistant/VoiceConsoleWindow";
import { CvDownloadButton } from "./CvDownloadButton";
import { ProfileAvatar } from "./ProfileAvatar";

interface HeroSectionProps {
  profile: ProfileData;
  lang: SupportedLang;
  voiceLocale: "en-US" | "es-MX";
}

const LABELS = {
  en: {
    explore: "Explore 6 Live Systems",
    downloadCv: "Download CV",
    hire: "Hire or Start a Project",
  },
  es: {
    explore: "Ver 6 Sistemas Reales",
    downloadCv: "Descargar CV",
    hire: "Contratar o Iniciar Proyecto",
  },
} as const;

export function HeroSection({ profile, lang, voiceLocale }: HeroSectionProps) {
  const t = LABELS[lang];

  return (
    <section
      id="top"
      className="mx-auto max-w-6xl px-5 pt-12 pb-16 md:pt-16 md:pb-20"
    >
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center gap-4">
            <ProfileAvatar
              src={profile.avatarUrl}
              alt={`${profile.name} — ${profile.role}`}
              size="lg"
            />
            <div className="min-w-0">
              <p className="font-mono-tech text-[11px] font-medium tracking-wider text-[#0071E3]">
                {profile.eyebrow}
              </p>
              <p className="text-sm font-medium text-[#6E6E73] mt-0.5">
                {profile.location}
              </p>
            </div>
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-[#1D1D1F] sm:text-5xl lg:leading-[1.08]">
            {profile.name}
            <span className="block text-[#6E6E73] font-semibold mt-1 text-2xl sm:text-3xl">
              {profile.headline}
            </span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-[#424245] sm:text-lg">
            {profile.summary}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#proof-of-work"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0062C4] transition-colors"
            >
              <span>{t.explore}</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <CvDownloadButton
              href={profile.cvUrl}
              fileName={profile.cvFileName}
              label={t.downloadCv}
            />
            <a
              href="#contact"
              className="inline-flex items-center justify-center rounded-full px-4 py-2.5 text-sm font-medium text-[#0071E3] hover:underline"
            >
              {t.hire}
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <VoiceConsoleWindow locale={voiceLocale} />
        </div>
      </div>
    </section>
  );
}
