import { NextRequest, NextResponse } from "next/server";
import { PipelineService } from "@/lib/services/pipeline.service";
import { auth } from "@/lib/auth";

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
    // Note: getById might not exist on PipelineService in the current plan,
    // so we get all and filter to maintain pattern
    const pipelines = await PipelineService.list(session.user.tenantId);
    const result = pipelines.find(p => p.id === id);
    if (!result) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
