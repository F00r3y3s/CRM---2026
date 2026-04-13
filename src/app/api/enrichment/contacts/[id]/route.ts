import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { EnrichmentService } from "@/lib/services/enrichment.service";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const tenantId = session.user.tenantId;
    const contactId = params.id;

    const job = await EnrichmentService.enrichContact(tenantId, contactId);

    return NextResponse.json({ success: true, jobId: job.id });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
