"use server";

import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";
import { revalidatePath } from "next/cache";

export async function smartImportAction(records: any[]) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    if (!records || records.length === 0) {
      return { success: false, error: "No records found in CSV" };
    }

    const tenantId = session.user.tenantId;
    const db = withTenant(tenantId);

    let contactCount = 0;
    let companyCount = 0;
    let errors: string[] = [];

    // Helper to get value case-insensitively, trimmed, and quote-cleaned
    const getVal = (record: any, ...keys: string[]) => {
      const recordKeys = Object.keys(record);
      for (const key of keys) {
        const foundKey = recordKeys.find(rk => {
          const cleanRk = rk.replace(/^"(.*)"$/, '$1').replace(/"/g, '').toLowerCase().trim();
          return cleanRk === key.toLowerCase().trim();
        });
        if (foundKey && record[foundKey] !== null && record[foundKey] !== undefined) {
          const val = String(record[foundKey]).trim().replace(/^"(.*)"$/, '$1');
          return val === "" ? null : val;
        }
      }
      return null;
    };

    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      try {
        // 1. Process Company
        let companyId = null;
        const companyName = getVal(record, "Company name", "Name", "Company");
        const companyDomain = getVal(record, "Company domain", "Domain", "Website");

        if (companyName) {
          const company = await db.company.findFirst({
            where: {
              tenantId,
              OR: [
                { name: companyName },
                { domain: companyDomain || undefined }
              ].filter(cond => !!cond.name || (cond.domain !== undefined && cond.domain !== null))
            }
          });

          if (company) {
            companyId = company.id;
          } else {
            try {
              const foundedVal = getVal(record, "Company founded year", "Founded", "Year Founded");
              const foundedYear = foundedVal && !isNaN(parseInt(foundedVal)) ? parseInt(foundedVal) : null;
              
              const newCompany = await db.company.create({
                data: {
                  tenantId,
                  name: companyName,
                  domain: companyDomain,
                  industry: getVal(record, "Company industry", "Industry"),
                  size: getVal(record, "Company size", "Size"),
                  type: getVal(record, "Company type", "Type"),
                  description: getVal(record, "Company description", "Description"),
                  foundedYear,
                  headquarters: getVal(record, "Company headquarters", "Headquarters"),
                  linkedinUrl: getVal(record, "Company linkedIn", "Company LinkedIn"),
                  source: getVal(record, "Company source", "Source"),
                  socialProfiles: getVal(record, "Company associated_company_social") ? { url: getVal(record, "Company associated_company_social") } : undefined,
                }
              });
              companyId = newCompany.id;
              companyCount++;
            } catch (e: any) {
              if (errors.length < 3) errors.push(`Row ${i} Company Error (${companyName}): ${e.message}`);
            }
          }
        }

        // 2. Process Contact
        const firstName = getVal(record, "First name", "Given Name", "First");
        const lastName = getVal(record, "Last name", "Surname", "Last");
        const email = getVal(record, "Email", "Email Address");
        
        if (firstName || lastName || email) {
          let ownerId = session.user.id;
          const ownerName = getVal(record, "Owner", "Contact Owner");
          if (ownerName) {
            const ownerUser = await db.user.findFirst({
              where: { tenantId, name: { contains: ownerName, mode: 'insensitive' } }
            });
            if (ownerUser) ownerId = ownerUser.id;
          }

          try {
            let existingContact = null;
            if (email) {
              existingContact = await db.contact.findFirst({ 
                where: { tenantId, email } 
              });
            }

            if (!existingContact) {
              await db.contact.create({
                data: {
                  tenantId,
                  companyId,
                  ownerId,
                  firstName: firstName || "Unknown",
                  lastName: lastName || "",
                  email: email || null,
                  phone: getVal(record, "Phone", "Mobile"),
                  title: getVal(record, "Job title", "Title", "Position"),
                  linkedinUrl: getVal(record, "LinkedIn", "Contact LinkedIn"),
                  countryCode: getVal(record, "Country code"),
                  emailStatus: getVal(record, "Email status"),
                  location: getVal(record, "Location"),
                  summary: getVal(record, "Summary"),
                  importNotes: getVal(record, "Notes"),
                  source: getVal(record, "Company source", "Source") || "CSV Import",
                }
              });
              contactCount++;
            }
          } catch (e: any) {
            if (errors.length < 3) errors.push(`Row ${i} Contact Error (${firstName}): ${e.message}`);
          }
        }
      } catch (e: any) {
        if (errors.length < 3) errors.push(`Row ${i} Logic Error: ${e.message}`);
      }
    }

    revalidatePath("/(dashboard)", "layout");
    return { 
      success: true, 
      contactCount, 
      companyCount,
      debug: {
        processedRows: records.length,
        contactsAdded: contactCount,
        companiesAdded: companyCount,
        firstKeys: Object.keys(records[0] || {}),
        errors: errors
      }
    };
  } catch (error: any) {
    console.error(`[smartImportAction] Global failure:`, error);
    return { success: false, error: error.message || "Bulk import failed" };
  }
}
