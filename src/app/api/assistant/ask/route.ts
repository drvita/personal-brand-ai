import { NextRequest, NextResponse } from "next/server";
import { askRequestSchema } from "@/infrastructure/content/schemas";
import { getAskAssistantUseCase, getRateLimiter } from "@/infrastructure/container";

export async function POST(request: NextRequest) {
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const rate = getRateLimiter().check(clientIp);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait a moment and try again." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = askRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide a valid question (2–400 characters)." },
      { status: 400 },
    );
  }

  try {
    const answer = await getAskAssistantUseCase().execute(parsed.data);
    return NextResponse.json(answer);
  } catch {
    return NextResponse.json(
      { error: "Assistant failed to generate a response." },
      { status: 500 },
    );
  }
}
