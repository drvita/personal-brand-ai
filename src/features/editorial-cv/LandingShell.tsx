"use client";

import { useEffect, useState } from "react";
import type { ProfileData, SupportedLang } from "@/domain/entities/profile";
import { CapabilitiesGrid } from "./CapabilitiesGrid";
import { ContactSection } from "./ContactSection";
import { HeroSection } from "./HeroSection";
import { ProofOfWorkGrid } from "./ProofOfWorkGrid";
import { TopMenuBar } from "./TopMenuBar";
import { TrackRecordSection } from "./TrackRecordSection";

interface LandingShellProps {
  profiles: Record<SupportedLang, ProfileData>;
}

export function LandingShell({ profiles }: LandingShellProps) {
  const [lang, setLang] = useState<SupportedLang>("en");
  const profile = profiles[lang];
  const voiceLocale = lang === "es" ? "es-MX" : "en-US";

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      <TopMenuBar
        shortMark={profile.shortMark}
        availability={profile.availability}
        cvUrl={profile.cvUrl}
        cvFileName={profile.cvFileName}
        lang={lang}
        onChangeLang={setLang}
      />
      <main>
        <HeroSection profile={profile} lang={lang} voiceLocale={voiceLocale} />
        <ProofOfWorkGrid projects={profile.projects} lang={lang} />
        <CapabilitiesGrid capabilities={profile.capabilities} lang={lang} />
        <TrackRecordSection
          trackRecord={profile.trackRecord}
          principles={profile.principles}
          lang={lang}
        />
        <ContactSection profile={profile} lang={lang} />
      </main>
    </div>
  );
}
