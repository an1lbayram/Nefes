import { NextResponse } from "next/server";
import { sendPush } from "@/server/push";
import { isSameOrigin, subscriptionSchema } from "@/server/reminders";

/** Sends one test notification right away so the person can see it works. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = subscriptionSchema.safeParse((body as { subscription?: unknown })?.subscription);
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });

  try {
    const outcome = await sendPush(
      parsed.data,
      { title: "Nefes", body: "Bildirimler çalışıyor. Hatırlatmalar bu şekilde görünecek.", tag: "test", url: "/panel/ayarlar" },
      300,
    );
    return NextResponse.json({ outcome }, { status: outcome === "sent" ? 200 : 502 });
  } catch (error) {
    console.error("test push failed", (error as Error).name);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
