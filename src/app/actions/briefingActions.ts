"use server";

import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { withTenant } from "@/lib/db/rls-prisma";
import { auth } from "@/lib/auth";

export async function generateClientBriefingAction(contactId: string) {
  const session = await auth();
  if (!session?.user?.tenantId) return { error: "Unauthorized" };

  const db = withTenant(session.user.tenantId);
  // Gather all context data for the contact
  const contact = await db.contact.findFirst({
    where: { id: contactId },
    include: {
      company: true,
      activities: {
        orderBy: { date: "desc" },
        take: 20,
      },
      notes: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      deals: {
        orderBy: { updatedAt: "desc" },
        take: 5,
        include: { stage: true, pipeline: true },
      },
    },
  });

  if (!contact) return { error: "Contact not found" };

  // Structure prompt context
  const activitiesSummary = contact.activities
    .map((a) => `[${a.date.toISOString().split("T")[0]}] ${a.type} (${a.direction}): ${a.subject}`)
    .join("\n") || "No recent activities.";

  const notesSummary = contact.notes
    .map((n) => `[Note ${n.createdAt.toISOString().split("T")[0]}]: ${n.body.substring(0, 300)}`)
    .join("\n") || "No notes.";

  const dealsSummary = contact.deals
    .map((d) => `Deal: "${d.title}" | Stage: ${d.stage.name} | Value: ${d.currency} ${d.value} | Status: ${d.status}`)
    .join("\n") || "No deals.";

  const companySummary = contact.company
    ? `Company: ${contact.company.name} | Industry: ${contact.company.industry ?? "Unknown"} | Size: ${contact.company.size ?? "Unknown"} | Employees: ${contact.company.employeeCount ?? "Unknown"}`
    : "No company linked.";

  const prompt = `
You are a professional sales intelligence assistant. Synthesize the following data about a sales contact into a concise, structured "One-Page Client Briefing" in Markdown format.

# Contact
Name: ${contact.firstName} ${contact.lastName}
Email: ${contact.email ?? "N/A"}
Title: ${contact.title ?? "N/A"}
Lifecycle Stage: ${contact.lifecycleStage}
Lead Score: ${contact.score}

# Company
${companySummary}

# Active Deals
${dealsSummary}

# Recent Activities (last 20)
${activitiesSummary}

# Notes (last 10)
${notesSummary}

---
Please provide:
1. **Executive Summary** (2-3 sentences: who they are and where they stand)
2. **Relationship Status** (engagement level, last touchpoint, deal stage)
3. **Key Talking Points** (3-5 bullet points for the meeting)
4. **Recommended Next Steps** (1-2 concrete actions)
5. **Risk Flags** (any concerns like stagnant deal, unanswered follow-ups)
Keep it concise and scannable. Use Markdown headers and bullets.
`.trim();

  try {
    const { text } = await generateText({
      model: openai("gpt-4o-mini"),
      prompt,
      maxOutputTokens: 1000,
    });
    return { success: true, output: text };
  } catch (err: any) {
    return { error: err.message || "LLM error" };
  }
}
