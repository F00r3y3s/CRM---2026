import { NextRequest, NextResponse } from "next/server";
import { ContactService } from "@/lib/services/contact.service";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = req.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const search = searchParams.get("search") || undefined;
    const lifecycleStage = searchParams.get("lifecycleStage") || undefined;
    const ownerId = searchParams.get("ownerId") || undefined;

    const result = await ContactService.list(session.user.tenantId, {
      page,
      search,
      lifecycleStage,
      ownerId,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
