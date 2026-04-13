-- CreateEnum
CREATE TYPE "TaskStatus" AS ENUM ('TODO', 'IN_PROGRESS', 'DONE');

-- CreateEnum
CREATE TYPE "TaskPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateTable
CREATE TABLE "Task" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "status" "TaskStatus" NOT NULL DEFAULT 'TODO',
    "priority" "TaskPriority" NOT NULL DEFAULT 'MEDIUM',
    "dueDate" TIMESTAMP(3),
    "assigneeId" TEXT,
    "createdBy" TEXT NOT NULL,
    "relatedEntityType" TEXT,
    "relatedEntityId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Task_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InAppNotification" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "recipientId" TEXT NOT NULL,
    "senderId" TEXT,
    "type" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "relatedEntityType" TEXT,
    "relatedEntityId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InAppNotification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Task_tenantId_idx" ON "Task"("tenantId");
CREATE INDEX "Task_tenantId_assigneeId_idx" ON "Task"("tenantId", "assigneeId");
CREATE INDEX "Task_relatedEntityType_relatedEntityId_idx" ON "Task"("relatedEntityType", "relatedEntityId");
CREATE INDEX "InAppNotification_tenantId_recipientId_read_idx" ON "InAppNotification"("tenantId", "recipientId", "read");

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Task" ADD CONSTRAINT "Task_assigneeId_fkey" FOREIGN KEY ("assigneeId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Task" ADD CONSTRAINT "Task_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "InAppNotification" ADD CONSTRAINT "InAppNotification_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Enable RLS for the new tables
ALTER TABLE "Task" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "InAppNotification" ENABLE ROW LEVEL SECURITY;

-- Task: tenant isolation policy
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "Task";
CREATE POLICY "tenant_isolation_policy" ON "Task"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

-- InAppNotification: tenant isolation policy
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "InAppNotification";
CREATE POLICY "tenant_isolation_policy" ON "InAppNotification"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));
