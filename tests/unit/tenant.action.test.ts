import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createWorkspaceAction } from '../../src/actions/tenant.action';

vi.mock('../../src/lib/db/rls-prisma', () => ({
  systemPrisma: {
    $transaction: vi.fn(async (cb) => {
      // Mock the transaction callback providing fake Prisma client
      return cb({
        tenant: { create: vi.fn().mockResolvedValue({ id: 'tenant-123', name: 'Test Corp' }) },
        user: { update: vi.fn().mockResolvedValue({ id: 'user-1', tenantId: 'tenant-123', role: 'ADMIN' }) }
      });
    }),
  }
}));

describe('createWorkspaceAction', () => {
  it('fails if no company name is provided', async () => {
    const result = await createWorkspaceAction({ companyName: '' }, 'user-1');
    expect(result.success).toBe(false);
    expect(result.error).toContain('Company name is required');
  });

  it('fails if no user ID context is provided', async () => {
    const result = await createWorkspaceAction({ companyName: 'Test Corp' }, '');
    expect(result.success).toBe(false);
    expect(result.error).toContain('User context is required');
  });

  it('creates a tenant and updates the user role to ADMIN', async () => {
    const result = await createWorkspaceAction({ companyName: 'Test Corp' }, 'user-1');
    expect(result.success).toBe(true);
    expect(result.data?.tenant.id).toBe('tenant-123');
    expect(result.data?.user.role).toBe('ADMIN');
  });
});
