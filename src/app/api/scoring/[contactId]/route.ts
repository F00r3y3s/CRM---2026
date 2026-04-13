import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ contactId: string }> }
) {
  try {
    const params = await context.params;
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const tenantId = session.user.tenantId;
    const contactId = params.contactId;
    const db = withTenant(tenantId);

    // Verify contact belongs to tenant (handled by RLS now)
    const contact = await db.contact.findFirst({
      where: { id: contactId, isDeleted: false },
    });

    if (!contact) {
      return NextResponse.json({ error: "Contact not found" }, { status: 404 });
    }

    // Get the most recent score recalculation history
    const history = await db.leadScoreHistory.findFirst({
      where: { contactId },
      orderBy: { scoredAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      currentScore: contact.score || 0,
      breakdown: history?.contributingFactors || {},
      lastUpdated: history?.scoredAt || null,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
