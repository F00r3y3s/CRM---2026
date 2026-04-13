import { getRegisteredProviders, PersonInput, PersonResult, CompanyInput, CompanyResult } from "./providers";
import { CreditService } from "./credit.service";
import { prisma } from "@/lib/db/prisma";

export class WaterfallEngine {
  /**
   * Enriches a person by cascading through available providers until target fields are found.
   */
  static async enrichPerson(tenantId: string, contactId: string, input: PersonInput) {
    const providers = getRegisteredProviders();
    const providersAttempted: string[] = [];
    const fieldsEnriched: Record<string, string> = {};
    
    // Initial result starts empty; we fill it in
    const mergedResult: Partial<PersonResult> = {};
    
    for (const provider of providers) {
      if (await provider.isEnabled()) {
        const hasBudget = await CreditService.checkBudget(tenantId, provider.name, 1);
        if (!hasBudget) {
          console.warn(`[WaterfallEngine] Provider ${provider.name} budget exceeded for tenant ${tenantId}`);
          continue;
        }

        providersAttempted.push(provider.name);
        try {
          const res = await provider.enrichPerson(input);
          if (res && res.creditsUsed > 0) {
            await CreditService.recordUsage(
              tenantId, 
              provider.name, 
              res.creditsUsed, 
              "enrichPerson", 
              0, 
              "Contact", 
              contactId
            );
            
            // Merge logic: only take fields we don't already have
            if (res.email && !mergedResult.email) {
              mergedResult.email = res.email;
              fieldsEnriched["email"] = provider.name;
            }
            if (res.phone && !mergedResult.phone) {
              mergedResult.phone = res.phone;
              fieldsEnriched["phone"] = provider.name;
            }
            if (res.title && !mergedResult.title) {
              mergedResult.title = res.title;
              fieldsEnriched["title"] = provider.name;
            }
            if (res.linkedinUrl && !mergedResult.linkedinUrl) {
              mergedResult.linkedinUrl = res.linkedinUrl;
              fieldsEnriched["linkedinUrl"] = provider.name;
            }

            // Check if we have enough data to stop early (e.g. Email and Phone and LinkedIn are all present)
            if (mergedResult.email && mergedResult.phone && mergedResult.linkedinUrl) {
               break; 
            }
          }
        } catch (error) {
           console.error(`[WaterfallEngine] Provider ${provider.name} failed:`, error);
           // A real circuit breaker implementation would trip here.
        }
      }
    }

    return { 
      result: mergedResult as PersonResult, 
      providersAttempted,
      fieldsEnriched 
    };
  }

  /**
   * Same logic, but targeting companies.
   */
  static async enrichCompany(tenantId: string, companyId: string, input: CompanyInput) {
    const providers = getRegisteredProviders();
    const providersAttempted: string[] = [];
    const fieldsEnriched: Record<string, string> = {};
    const mergedResult: Partial<CompanyResult> = {};
    
    for (const provider of providers) {
      if (await provider.isEnabled()) {
        const hasBudget = await CreditService.checkBudget(tenantId, provider.name, 1);
        if (!hasBudget) continue;

        providersAttempted.push(provider.name);
        try {
          const res = await provider.enrichCompany(input);
          if (res && res.creditsUsed > 0) {
            await CreditService.recordUsage(tenantId, provider.name, res.creditsUsed, "enrichCompany", 0, "Company", companyId);
            
            if (res.revenue && !mergedResult.revenue) { mergedResult.revenue = res.revenue; fieldsEnriched["revenue"] = provider.name; }
            if (res.employeeCount && !mergedResult.employeeCount) { mergedResult.employeeCount = res.employeeCount; fieldsEnriched["employeeCount"] = provider.name; }
            if (res.industry && !mergedResult.industry) { mergedResult.industry = res.industry; fieldsEnriched["industry"] = provider.name; }
            if (res.headquarters && !mergedResult.headquarters) { mergedResult.headquarters = res.headquarters; fieldsEnriched["headquarters"] = provider.name; }

            // Stop early check for companies
            if (mergedResult.revenue && mergedResult.employeeCount && mergedResult.industry && mergedResult.headquarters) {
               break;
            }
          }
        } catch (error) {
           console.error(`[WaterfallEngine] Provider ${provider.name} failed:`, error);
        }
      }
    }

    return { 
      result: mergedResult as CompanyResult, 
      providersAttempted,
      fieldsEnriched 
    };
  }
}
