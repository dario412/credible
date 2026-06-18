import { NextRequest, NextResponse } from "next/server";
import { listWaitlistEntries } from "@/lib/waitlist-storage";

export const runtime = "nodejs";

function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.WAITLIST_ADMIN_SECRET;

  if (!secret) {
    return false;
  }

  const authorization = request.headers.get("authorization");

  if (authorization === `Bearer ${secret}`) {
    return true;
  }

  return request.nextUrl.searchParams.get("secret") === secret;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const entries = await listWaitlistEntries();

    return NextResponse.json({
      count: entries.length,
      entries,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load waitlist entries." },
      { status: 500 },
    );
  }
}
