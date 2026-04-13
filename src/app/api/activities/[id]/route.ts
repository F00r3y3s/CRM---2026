import { NextRequest, NextResponse } from "next/server";
import { ActivityService } from "@/lib/services/activity.service";
import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const db = withTenant(session.user.tenantId);
    // Activity by ID (not part of the standard list)
    const result = await db.activity.findFirst({
        where: { id },
        include: { user: true, contact: true, company: true, deal: true }
    });

    if (!result) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
