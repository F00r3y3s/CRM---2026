"use server";

import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";
import { revalidatePath } from "next/cache";

type ActionResult<T = void> = { success: true; data?: T } | { success: false; error: string };

export async function getSequencesAction(): Promise<ActionResult<any>> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Unauthorized" };

  const db = withTenant(session.user.tenantId);
  const sequences = await db.sequence.findMany({
    orderBy: { createdAt: "desc" }
  });

  return { success: true, data: sequences };
}

export async function getSequenceByIdAction(id: string): Promise<ActionResult<any>> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Unauthorized" };

  const db = withTenant(session.user.tenantId);
  const sequence = await db.sequence.findUnique({
    where: { id },
    include: { steps: true }
  });

  if (!sequence) return { success: false, error: "Sequence not found" };

  return { success: true, data: sequence };
}

export async function saveSequenceAction(data: any): Promise<ActionResult<any>> {
  const session = await auth();
  const tenantId = session?.user?.tenantId;
  if (!tenantId) return { success: false, error: "Unauthorized" };

  if (!data.name || typeof data.name !== "string" || !data.name.trim()) {
    return { success: false, error: "Name is required" };
  }

  const db = withTenant(tenantId);
  
  try {
    const result = await db.$transaction(async (tx: any) => {
      let sequenceId = data.id;
      
      if (sequenceId) {
        await tx.sequence.update({
          where: { id: sequenceId },
          data: {
            name: data.name.trim(),
            description: data.description,
            isActive: data.isActive || false,
            canvasState: data.canvasState,
          }
        });
        
        await tx.sequenceStep.deleteMany({
          where: { sequenceId }
        });
      } else {
        const seq = await tx.sequence.create({
          data: {
            name: data.name.trim(),
            description: data.description,
            isActive: data.isActive || false,
            canvasState: data.canvasState, // Need TypeScript ignore typically if not JsonValue compliant, but Prisma takes it
            tenantId
          }
        });
        sequenceId = seq.id;
      }

      const nodes = data.canvasState?.nodes || [];
      const edges = data.canvasState?.edges || [];
      
      const stepMapping = new Map<string, any>();
      
      for (const node of nodes) {
        stepMapping.set(node.id, {
          nodeId: node.id,
          type: node.type === "emailNode" ? "EMAIL" : "DELAY",
          delayMinutes: node.data?.delayMinutes || null,
          templateSubject: node.data?.subject || null,
          templateBody: node.data?.body || null,
        });
      }
      
      // Resolve edge connection pointers based on React Flow UI pointers
      for (const edge of edges) {
        const sourceStep = stepMapping.get(edge.source);
        if (sourceStep) {
           sourceStep.nextTargetNodeId = edge.target; 
        }
      }
      
      const createdSteps = new Map<string, string>(); 
      
      // First pass: create all steps in DB to generate their real IDs
      for (const [, stepInput] of stepMapping.entries()) {
        const newStep = await tx.sequenceStep.create({
          data: {
            tenantId,
            sequenceId,
            type: stepInput.type,
            delayMinutes: stepInput.delayMinutes,
            templateSubject: stepInput.templateSubject,
            templateBody: stepInput.templateBody,
          }
        });
        createdSteps.set(stepInput.nodeId, newStep.id);
      }
      
      // Second pass: wire the linked list
      for (const [, stepInput] of stepMapping.entries()) {
        if (stepInput.nextTargetNodeId) {
          const dbId = createdSteps.get(stepInput.nodeId);
          const nextDbId = createdSteps.get(stepInput.nextTargetNodeId);
          
          if (dbId && nextDbId) {
            await tx.sequenceStep.update({
              where: { id: dbId },
              data: { nextStepId: nextDbId }
            });
          }
        }
      }
      
      return sequenceId;
    });

    revalidatePath("/(dashboard)/settings/sequences", "layout");
    
    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: "Failed to save sequence: " + error.message };
  }
}
