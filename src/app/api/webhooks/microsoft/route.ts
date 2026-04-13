import { NextResponse } from "next/server";
import { ratelimit } from "@/lib/ratelimit";
import { syncQueue } from "@/lib/queue/sync-queue";

export async function POST(request: Request) {
  try {
    // 1. Extract Payload First (Microsoft sends validationToken or JSON payload)
    const payload = await request.text(); 

    // Handle Microsoft Graph Webhook validation pattern without rate limiting it aggressively
    if (request.url.includes("validationToken")) {
      const { searchParams } = new URL(request.url);
      const validationToken = searchParams.get("validationToken");
      if (validationToken) {
        return new NextResponse(validationToken, {
          status: 200,
          headers: { "Content-Type": "text/plain" },
        });
      }
    }

    // 2. Parse if JSON
    let parsedPayload;
    try {
      parsedPayload = JSON.parse(payload);
    } catch {
      parsedPayload = payload;
    }

    // 3. Identify resource for rate limiting (Microsoft Graph webhook subscription ID)
    const subscriptionId = parsedPayload?.value?.[0]?.subscriptionId ?? "anonymous_microsoft_hook";
    
    // 4. Perform Rate Limit keyed by resource subscription
    const { success } = await ratelimit.limit(`webhook:microsoft:${subscriptionId}`);
    if (!success) {
      return NextResponse.json(
        { error: "Too many requests" }, 
        { status: 429 }
      );
    }

    // 5. Enqueue to BullMQ
    await syncQueue.add("microsoft-webhook", {
      provider: "microsoft",
      payload: parsedPayload,
      receivedAt: Date.now(),
    });

    // 6. Return 200 HTTP instantly (Graph requires 202 normally, but spec says 200 is acceptable)
    return NextResponse.json({ success: true, queued: true });
  } catch (error) {
    console.error("Failed to enqueue microsoft webhook:", error);
    return NextResponse.json({ error: "Bad Request" }, { status: 400 });
  }
}
