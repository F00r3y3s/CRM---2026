import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST as GoogleWebhookPOST } from '../../src/app/api/webhooks/google/route.js';
import { ratelimit } from '../../src/lib/ratelimit.js';

// Mock BullMQ Queue and Ratelimit
vi.mock('../../src/lib/queue/sync-queue.js', () => ({
  syncQueue: {
    add: vi.fn().mockResolvedValue(true),
  },
}));

vi.mock('../../src/lib/ratelimit.js', () => ({
  ratelimit: {
    limit: vi.fn(),
  },
}));

describe('Webhook Webhook API Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return 429 when rate limit is exceeded', async () => {
    // Mock limit failure
    (ratelimit.limit as any).mockResolvedValue({ success: false });

    const req = new Request('http://localhost:3000/api/webhooks/google', {
      method: 'POST',
      headers: {
        'x-forwarded-for': '192.168.1.1',
      },
      body: JSON.stringify({ messageId: 'test' }),
    });

    const response = await GoogleWebhookPOST(req);
    
    expect(response.status).toBe(429);
    const data = await response.json();
    expect(data.error).toBe('Too many requests');
    expect(ratelimit.limit).toHaveBeenCalledWith('webhook:google:192.168.1.1');
  });

  it('should enqueue payload and return 200 immediately when rate limit passes', async () => {
    // Mock limit success
    (ratelimit.limit as any).mockResolvedValue({ success: true });

    const req = new Request('http://localhost:3000/api/webhooks/google', {
      method: 'POST',
      headers: {
        'x-forwarded-for': '192.168.1.2',
      },
      body: JSON.stringify({ messageId: 'test-valid' }),
    });

    const response = await GoogleWebhookPOST(req);
    
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.queued).toBe(true);
  });
});
