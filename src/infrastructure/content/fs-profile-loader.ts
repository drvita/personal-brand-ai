import fs from "node:fs";
import path from "node:path";
import type { ProfileData, SupportedLang } from "@/domain/entities/profile";
import { profileSchema } from "./schemas";

const cachedProfiles = new Map<SupportedLang, ProfileData>();

export function loadProfileSync(lang: SupportedLang = "en"): ProfileData {
  const existing = cachedProfiles.get(lang);
  if (existing && process.env.NODE_ENV === "production") {
    return existing;
  }

  const fileName = lang === "es" ? "profile.es.json" : "profile.json";
  const filePath = path.join(process.cwd(), "content", fileName);
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = profileSchema.parse(JSON.parse(raw));
  cachedProfiles.set(lang, parsed);
  return parsed;
}
