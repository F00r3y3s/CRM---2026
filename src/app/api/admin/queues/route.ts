import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

// Bull Board is a standalone express-based dashboard.
// We expose it via a simple auth-gated redirect to protect it.
// The actual Bull Board dashboard needs to be served from a separate
// worker process (see scripts/queue-dashboard.ts), not from Next.js
// middleware (Next.js App Router doesn't support mounting express apps).
//
// This route acts as:
// 1. An auth guard — only OWNER/ADMIN roles can access
// 2. A proxy redirect to the worker dashboard on dev port 3001
// In production, the separate worker process is deployed alongside Next.js.

const BULL_BOARD_URL = process.env.BULL_BOARD_URL || "http://localhost:3001/admin/queues";

export async function GET(req: NextRequest) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // @ts-ignore - role is on the session user after our auth callbacks
  const role = session.user.role as string;
  if (role !== "OWNER" && role !== "ADMIN") {
    return NextResponse.json(
      { error: "Forbidden: Only OWNER or ADMIN can access queue dashboard" },
      { status: 403 }
    );
  }

  return NextResponse.redirect(BULL_BOARD_URL);
}
