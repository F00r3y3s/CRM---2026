import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = withTenant(session.user.tenantId);

    const duplicates = await db.duplicateCandidate.findMany({
      where: {
        status: "PENDING",
      },
      orderBy: {
        confidence: "desc",
      },
    });

    return NextResponse.json({ success: true, duplicateCandidates: duplicates });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
