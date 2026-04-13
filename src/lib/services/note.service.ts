import { withTenant } from "@/lib/db/rls-prisma";
import { AuditService } from "./audit.service";

export interface NoteInput {
  body: string;
  contactId?: string;
  companyId?: string;
  dealId?: string;
}

export class NoteService {
  static async create(tenantId: string, userId: string, data: NoteInput) {
    const db = withTenant(tenantId);
    const note = await db.note.create({
      data: {
        ...data,
        tenantId,
        userId,
      },
      include: { user: true },
    });
    await AuditService.log(tenantId, userId, "Note", note.id, "CREATE", data);
    return note;
  }

  static async update(tenantId: string, userId: string, id: string, body: string) {
    const db = withTenant(tenantId);
    const existing = await db.note.findFirst({ where: { id } });
    if (!existing) throw new Error("Note not found");
    const note = await db.note.update({
      where: { id },
      data: { body },
      include: { user: true },
    });
    await AuditService.log(tenantId, userId, "Note", id, "UPDATE", { body });
    return note;
  }

  static async delete(tenantId: string, userId: string, id: string) {
    const db = withTenant(tenantId);
    const existing = await db.note.findFirst({ where: { id } });
    if (!existing) throw new Error("Note not found");
    await db.note.delete({ where: { id } });
    await AuditService.log(tenantId, userId, "Note", id, "DELETE", {});
  }
}
