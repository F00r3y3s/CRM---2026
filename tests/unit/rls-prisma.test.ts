import { describe, it, expect, vi, beforeEach } from 'vitest';
import { withTenant } from '../../src/lib/db/rls-prisma';

// Mock the global prisma exported from db/prisma
vi.mock('../../src/lib/db/prisma', () => {
  return {
    prisma: {
      $extends: vi.fn((extensionArgs) => {
        return extensionArgs;
      }),
      $transaction: vi.fn(),
      $executeRawUnsafe: vi.fn(),
    }
  };
});

describe('RLS Prisma Client Extension', () => {
  it('throws an error if tenantId is missing', () => {
    expect(() => withTenant('')).toThrow('tenantId is required');
  });

  it('initializes the extension with globalPrisma', () => {
    const extendedPrisma = withTenant('tenant-123') as any;
    expect(extendedPrisma.query.$allModels.$allOperations).toBeDefined();
  });
});
