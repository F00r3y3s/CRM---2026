import { NextResponse } from "next/server";
import { ratelimit } from "@/lib/ratelimit";
import { syncQueue } from "@/lib/queue/sync-queue";

export async function POST(request: Request) {
  // 1. Identify resource for rate limiting (Google Push API standard header)
  const resourceId = request.headers.get("x-goog-resource-id") ?? "anonymous_google_hook";
  
  // 2. Perform Rate Limit keyed by resource subscription
  const { success } = await ratelimit.limit(`webhook:google:${resourceId}`);
  if (!success) {
    return NextResponse.json(
      { error: "Too many requests" }, 
      { status: 429 }
    );
  }

  try {
    // 3. Extract Payload
    const payload = await request.json();

    // 4. Validate basic structure if needed (Google uses historyId in payload)
    // Omitted heavy validation as per spec indicating offloading to worker

    // 5. Enqueue to BullMQ for actual heavy processing
    await syncQueue.add("google-webhook", {
      provider: "google",
      payload,
      receivedAt: Date.now(),
    });

    // 6. Return 200 HTTP instantly
    return NextResponse.json({ success: true, queued: true });
  } catch (error) {
    console.error("Failed to enqueue google webhook:", error);
    // Even if JSON parsing fails, we return a 400 or just ignore
    return NextResponse.json({ error: "Bad Request" }, { status: 400 });
  }
}
