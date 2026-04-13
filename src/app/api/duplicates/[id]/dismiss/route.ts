import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { dismissDuplicateAction } from "@/app/actions/deduplication";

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

    const candidateId = params.id;

    // Notice: Server action does not directly return errors in a struct but revalidates.
    // If it throws, we catch below.
    await dismissDuplicateAction(candidateId);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
