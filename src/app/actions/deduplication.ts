"use server";
import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";
import { revalidatePath } from "next/cache";

export async function dismissDuplicateAction(candidateId: string) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");
  const db = withTenant(session.user.tenantId);

  await db.duplicateCandidate.update({
    where: { id: candidateId },
    data: { status: "DISMISSED", resolvedAt: new Date() }
  });
  revalidatePath("/settings/deduplication");
}

export async function mergeDuplicateAction(keepId: string, mergeId: string) {
  const session = await auth();
  if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };
  const db = withTenant(session.user.tenantId);

  try {
    // In a full implementation, this transfers Deals, Activities, Notes
    // from mergeId to keepId, updates custom fields, and deletes mergeId.
    // For the MVP, we just update the DuplicateCandidate record.
    
    const cand = await db.duplicateCandidate.findFirst({
      where: {
        OR: [
          { entityIdA: keepId, entityIdB: mergeId },
          { entityIdA: mergeId, entityIdB: keepId }
        ]
      }
    });

    if (cand) {
       await db.duplicateCandidate.update({
         where: { id: cand.id },
         data: { status: "MERGED", resolvedAt: new Date() }
       });
       
       // Marking the "merged" record as deleted
       await db.contact.update({
         where: { id: mergeId },
         data: { isDeleted: true }
       });
    }

    revalidatePath("/settings/deduplication");
    revalidatePath("/contacts");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
