import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { mergeDuplicateAction } from "@/app/actions/deduplication";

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

    const { id: keepId } = params;
    const body = await req.json();
    const { mergeId } = body;

    if (!mergeId) {
      return NextResponse.json(
        { error: "Missing mergeId payload parameter" },
        { status: 400 }
      );
    }

    const result = await mergeDuplicateAction(keepId, mergeId);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
