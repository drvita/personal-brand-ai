import { LandingShell } from "@/features/editorial-cv/LandingShell";
import { getProfileUseCase } from "@/infrastructure/container";

export default async function HomePage() {
  const useCase = getProfileUseCase();
  const [en, es] = await Promise.all([
    useCase.execute("en"),
    useCase.execute("es"),
  ]);

  return <LandingShell profiles={{ en, es }} />;
}
