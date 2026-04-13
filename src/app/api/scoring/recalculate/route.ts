import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";
import { scoringQueue } from "@/lib/queue/scoring.queue";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const tenantId = session.user.tenantId;
    const db = withTenant(tenantId);

    // Fetch all active contacts for bulk recalculation
    const contacts = await db.contact.findMany({
      where: {
        isDeleted: false,
      },
      select: { id: true },
    });

    // We can chunk these into bullMQ, but for the MVP, push individual recalculate jobs 
    // to reuse the existing scoring queue structure
    const jobs = contacts.map((c) => ({
      name: "RECALCULATE_SCORE",
      data: { tenantId, contactId: c.id },
    }));

    await scoringQueue.addBulk(jobs);

    return NextResponse.json({
      success: true,
      queued: contacts.length,
      message: `Queued ${contacts.length} contacts for score recalculation.`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
