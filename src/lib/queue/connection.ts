// We export a plain ConnectionOptions object (not an ioredis instance) so that
// BullMQ uses its own internally-bundled ioredis. Passing an external ioredis
// instance causes a structural type mismatch because BullMQ bundles its own copy.
const redisUrl = new URL(process.env.REDIS_URL || "redis://localhost:6379");

export const connection = {
  host: redisUrl.hostname,
  port: Number(redisUrl.port) || 6379,
  password: redisUrl.password || undefined,
  // Required by BullMQ — prevents "maxRetriesPerRequest must be null" error
  maxRetriesPerRequest: null,
} as const;
