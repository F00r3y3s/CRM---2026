import { prisma as globalPrisma } from "./prisma";

/**
 * Enhanced Prisma Client with Row-Level Security (RLS) support for Multi-Tenancy.
 * 
 * Usage:
 * const prisma = withTenant(tenantId);
 * await prisma.company.findMany(); // Will only return companies for this tenant
 *
 * System/Admin context:
 * const adminPrisma = withTenant('SYSTEM_BYPASS'); // Can be defined as a bypass logic later
 */
export function withTenant(tenantId: string) {
  if (!tenantId) {
    throw new Error("tenantId is required to instantiate RLS Prisma Client.");
  }
  
  return globalPrisma.$extends({
    query: {
      $allModels: {
        async $allOperations({ args, query }) {
          return globalPrisma.$transaction(async (tx) => {
            // Set the Postgres session variable specifically for this transaction
            await tx.$executeRaw`SELECT set_config('rls.tenant_id', ${tenantId}, true)`;
            
            // Execute the operation
            return query(args);
          });
        },
      },
    },
  });
}

// For system workers that need absolute raw access or BYPASSRLS
// (Make sure to use extreme caution)
export const systemPrisma = globalPrisma;
