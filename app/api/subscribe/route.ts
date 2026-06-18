import { NextRequest, NextResponse } from "next/server";
import { validateEmail, WAITLIST_MESSAGES } from "@/lib/waitlist";
import { appendWaitlistEntry } from "@/lib/waitlist-storage";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string };
    const result = validateEmail(body.email ?? "");

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    await appendWaitlistEntry(result.email);

    return NextResponse.json({
      message: WAITLIST_MESSAGES.success,
    });
  } catch (error) {
    console.error("[waitlist] subscribe failed:", error);

    return NextResponse.json(
      { error: "Unable to save your email. Please try again." },
      { status: 500 },
    );
  }
}
