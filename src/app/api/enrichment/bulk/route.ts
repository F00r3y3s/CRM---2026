import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { EnrichmentService } from "@/lib/services/enrichment.service";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const tenantId = session.user.tenantId;
    const body = await req.json();
    const { contactIds } = body;

    if (!Array.isArray(contactIds) || contactIds.length === 0) {
      return NextResponse.json(
        { error: "Invalid payload: contactIds array must not be empty" },
        { status: 400 }
      );
    }

    const jobs = await EnrichmentService.bulkEnrichContacts(tenantId, contactIds);

    return NextResponse.json({
      success: true,
      jobIds: jobs.map((job) => job.id),
      count: jobs.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
