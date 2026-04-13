import { NextRequest, NextResponse } from "next/server";
import { DealService } from "@/lib/services/deal.service";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = req.nextUrl.searchParams;
    const pipelineId = searchParams.get("pipelineId") || undefined;
    const page = parseInt(searchParams.get("page") || "1");

    const result = await DealService.list(session.user.tenantId, {
      pipelineId,
      page,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
