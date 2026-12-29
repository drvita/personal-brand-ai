import { CapabilitiesGrid } from "@/features/editorial-cv/CapabilitiesGrid";
import { ContactSection } from "@/features/editorial-cv/ContactSection";
import { HeroSection } from "@/features/editorial-cv/HeroSection";
import { ProofOfWorkGrid } from "@/features/editorial-cv/ProofOfWorkGrid";
import { TopMenuBar } from "@/features/editorial-cv/TopMenuBar";
import { TrackRecordSection } from "@/features/editorial-cv/TrackRecordSection";
import { getProfileUseCase } from "@/infrastructure/container";

export default async function HomePage() {
  const profile = await getProfileUseCase().execute();

  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      <TopMenuBar
        shortMark={profile.shortMark}
        availability={profile.availability}
        cvUrl={profile.cvUrl}
        cvFileName={profile.cvFileName}
      />
      <main>
        <HeroSection profile={profile} />
        <ProofOfWorkGrid projects={profile.projects} />
        <CapabilitiesGrid capabilities={profile.capabilities} />
        <TrackRecordSection
          trackRecord={profile.trackRecord}
          principles={profile.principles}
        />
        <ContactSection profile={profile} />
      </main>
    </div>
  );
}
