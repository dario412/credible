import { appendFile, mkdir } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = body.email?.trim().toLowerCase();

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    const dataDir = path.join(process.cwd(), "data");
    await mkdir(dataDir, { recursive: true });

    const entry = JSON.stringify({
      email,
      createdAt: new Date().toISOString(),
      source: "landing-waitlist",
    });

    await appendFile(path.join(dataDir, "waitlist.jsonl"), `${entry}\n`, "utf8");

    return NextResponse.json({
      message: "You're on the list. We'll be in touch soon.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to save your email. Please try again." },
      { status: 500 },
    );
  }
}
