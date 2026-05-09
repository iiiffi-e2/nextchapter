import { NextResponse } from "next/server";
import { completeRound } from "@/lib/complete-round";

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { roundId?: string };
  if (!body.roundId) {
    return NextResponse.json({ error: "roundId required" }, { status: 400 });
  }

  try {
    const result = await completeRound(body.roundId);
    return NextResponse.json({ ok: true, result });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
