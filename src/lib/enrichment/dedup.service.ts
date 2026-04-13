import { withTenant } from "@/lib/db/rls-prisma";
import { MatchType } from "@prisma/client";
import * as levenshtein from "fastest-levenshtein";

export class DedupService {
  /**
   * Scans a specific contact against all others to find duplicates
   * in the same tenant.
   */
  static async findDuplicatesForContact(tenantId: string, contactId: string) {
    const db = withTenant(tenantId);
    
    const target = await db.contact.findFirst({
      where: { id: contactId, isDeleted: false },
    });

    if (!target) return;

    const candidatesToCreate: { entityIdB: string, matchType: MatchType, confidence: number }[] = [];

    // 1. Exact Email Match
    if (target.email) {
      const emailMatches = await db.contact.findMany({
        where: { email: target.email, id: { not: contactId }, isDeleted: false },
      });
      emailMatches.forEach(c => candidatesToCreate.push({
        entityIdB: c.id,
        matchType: "EMAIL",
        confidence: 0.95,
      }));
    }

    // 2. Exact LinkedIn Match
    if (target.linkedinUrl) {
      const normalizedUrl = this.normalizeLinkedInUrl(target.linkedinUrl);
      const allContacts = await db.contact.findMany({
        where: { id: { not: contactId }, isDeleted: false, linkedinUrl: { not: null } },
      });
      allContacts.forEach(c => {
        if (c.linkedinUrl && this.normalizeLinkedInUrl(c.linkedinUrl) === normalizedUrl) {
          candidatesToCreate.push({
            entityIdB: c.id,
            matchType: "LINKEDIN",
            confidence: 0.90,
          });
        }
      });
    }

    // 3. Exact Phone Match
    if (target.phone) {
      const normalizedPhone = this.normalizePhone(target.phone);
      const allContacts = await db.contact.findMany({
        where: { id: { not: contactId }, isDeleted: false, phone: { not: null } },
      });
      allContacts.forEach(c => {
        if (c.phone && this.normalizePhone(c.phone) === normalizedPhone) {
          candidatesToCreate.push({
            entityIdB: c.id,
            matchType: "PHONE",
            confidence: 0.85,
          });
        }
      });
    }

    // 4. Fuzzy Name + Same Domain/Company
    // (A simplified version)
    if (target.firstName && target.lastName && target.companyId) {
       const companyMates = await db.contact.findMany({
         where: { companyId: target.companyId, id: { not: contactId }, isDeleted: false }
       });
       
       const targetName = `${target.firstName} ${target.lastName}`.toLowerCase();
       companyMates.forEach(c => {
          const cName = `${c.firstName} ${c.lastName}`.toLowerCase();
          const distance = levenshtein.distance(targetName, cName);
          
          if (distance <= 2) {
             candidatesToCreate.push({
               entityIdB: c.id,
               matchType: "FUZZY_NAME",
               confidence: 0.70,
             });
          }
       });
    }

    // Create DB records for anything found
    for (const cand of candidatesToCreate) {
      // Avoid duplicate duplicate records
      const existing = await db.duplicateCandidate.findFirst({
        where: {
          entityType: "Contact",
          OR: [
            { entityIdA: contactId, entityIdB: cand.entityIdB },
            { entityIdA: cand.entityIdB, entityIdB: contactId }
          ]
        }
      });
      
      if (!existing) {
        await db.duplicateCandidate.create({
          data: {
            tenantId,
            entityType: "Contact",
            entityIdA: contactId,
            entityIdB: cand.entityIdB,
            matchType: cand.matchType,
            confidence: cand.confidence,
          }
        });
      }
    }
  }

  static normalizeLinkedInUrl(url: string): string {
    return url
      .replace(/^https?:\/\/(www\.)?/, '')
      .replace(/\?.*$/, '')
      .replace(/\/$/, '')
      .toLowerCase();
  }

  static normalizePhone(phone: string): string {
    return phone.replace(/\D/g, ''); // strip all non-digits
  }
}
