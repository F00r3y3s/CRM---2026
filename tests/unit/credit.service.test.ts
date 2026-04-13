import { describe, it, expect, vi, beforeEach } from 'vitest';
import { decrementCredit, alertCreditExhausted } from '../../src/lib/services/credit.service';
import { systemPrisma } from '../../src/lib/db/rls-prisma';

vi.mock('../../src/lib/db/rls-prisma', () => ({
  systemPrisma: {
    tenant: {
      updateMany: vi.fn(),
    },
    user: {
      findMany: vi.fn(),
    },
    inAppNotification: {
      findFirst: vi.fn(),
      createMany: vi.fn(),
    },
  },
}));

describe('CreditService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('decrementCredit', () => {
    it('returns success and no exhaustion if count is 1', async () => {
      (systemPrisma.tenant.updateMany as any).mockResolvedValue({ count: 1 });

      const result = await decrementCredit('tenant-123');
      
      expect(result).toEqual({ success: true, exhausted: false });
      expect(systemPrisma.tenant.updateMany).toHaveBeenCalledWith({
        where: { id: 'tenant-123', availableCredits: { gt: 0 } },
        data: { availableCredits: { decrement: 1 } },
      });
      expect(systemPrisma.inAppNotification.createMany).not.toHaveBeenCalled();
    });

    it('returns success and exhausted if count is 0, and triggers alert', async () => {
      (systemPrisma.tenant.updateMany as any).mockResolvedValue({ count: 0 });
      (systemPrisma.user.findMany as any).mockResolvedValue([{ id: 'admin-1' }]);
      (systemPrisma.inAppNotification.findFirst as any).mockResolvedValue(null);

      const result = await decrementCredit('tenant-123');
      
      expect(result).toEqual({ success: true, exhausted: true });
      expect(systemPrisma.tenant.updateMany).toHaveBeenCalledWith({
        where: { id: 'tenant-123', availableCredits: { gt: 0 } },
        data: { availableCredits: { decrement: 1 } },
      });
      expect(systemPrisma.user.findMany).toHaveBeenCalledWith({
        where: { tenantId: 'tenant-123', role: 'ADMIN' },
      });
      expect(systemPrisma.inAppNotification.createMany).toHaveBeenCalledWith({
        data: [
          {
            recipientId: 'admin-1',
            tenantId: 'tenant-123',
            type: 'BILLING_ALERT',
            message: 'Credit limit reached — please upgrade your plan.',
            read: false,
          }
        ]
      });
    });

    it('returns failure but not crash on DB error', async () => {
      (systemPrisma.tenant.updateMany as any).mockRejectedValue(new Error('DB Error'));

      const result = await decrementCredit('tenant-error');
      
      expect(result).toEqual({ success: false, exhausted: false });
    });
  });

  describe('alertCreditExhausted', () => {
    it('does not create notifications if no admins exist', async () => {
      (systemPrisma.user.findMany as any).mockResolvedValue([]);

      await alertCreditExhausted('tenant-no-admin');

      expect(systemPrisma.inAppNotification.createMany).not.toHaveBeenCalled();
    });

    it('does not create notifications if an unread billing alert already exists', async () => {
      (systemPrisma.user.findMany as any).mockResolvedValue([{ id: 'admin-1' }]);
      (systemPrisma.inAppNotification.findFirst as any).mockResolvedValue({ id: 'alert-1' });

      await alertCreditExhausted('tenant-has-alert');

      expect(systemPrisma.inAppNotification.findFirst).toHaveBeenCalledWith({
        where: {
          tenantId: 'tenant-has-alert',
          type: 'BILLING_ALERT',
          read: false,
        },
      });
      expect(systemPrisma.inAppNotification.createMany).not.toHaveBeenCalled();
    });
  });
});
