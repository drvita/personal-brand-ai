import fs from "node:fs";
import path from "node:path";
import type { ProfileData } from "@/domain/entities/profile";
import { profileSchema } from "./schemas";

let cachedProfile: ProfileData | null = null;

export function loadProfileSync(): ProfileData {
  if (cachedProfile && process.env.NODE_ENV === "production") {
    return cachedProfile;
  }

  const filePath = path.join(process.cwd(), "content", "profile.json");
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = profileSchema.parse(JSON.parse(raw));
  cachedProfile = parsed;
  return parsed;
}
