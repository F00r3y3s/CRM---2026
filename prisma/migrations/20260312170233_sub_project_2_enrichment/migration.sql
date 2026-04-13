-- CreateEnum
CREATE TYPE "EnrichmentStatus" AS ENUM ('NOT_ENRICHED', 'PENDING', 'ENRICHED', 'PARTIALLY_ENRICHED', 'FAILED', 'STALE');

-- CreateEnum
CREATE TYPE "JobStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'PARTIAL');

-- CreateEnum
CREATE TYPE "ProviderStatus" AS ENUM ('SUCCESS', 'FAILED', 'SKIPPED');

-- CreateEnum
CREATE TYPE "MatchType" AS ENUM ('EMAIL', 'LINKEDIN', 'FUZZY_NAME', 'DOMAIN_NAME', 'COMPANY_NAME', 'PHONE');

-- CreateEnum
CREATE TYPE "DuplicateStatus" AS ENUM ('PENDING', 'MERGED', 'DISMISSED');

-- AlterTable
ALTER TABLE "Company" ADD COLUMN     "employeeCount" INTEGER,
ADD COLUMN     "enrichedAt" TIMESTAMP(3),
ADD COLUMN     "enrichmentStatus" "EnrichmentStatus" NOT NULL DEFAULT 'NOT_ENRICHED',
ADD COLUMN     "foundedYear" INTEGER,
ADD COLUMN     "fundingStage" TEXT,
ADD COLUMN     "fundingTotal" DOUBLE PRECISION,
ADD COLUMN     "headquarters" TEXT,
ADD COLUMN     "revenue" DOUBLE PRECISION,
ADD COLUMN     "socialProfiles" JSONB,
ADD COLUMN     "techStack" JSONB;

-- AlterTable
ALTER TABLE "Contact" ADD COLUMN     "enrichedAt" TIMESTAMP(3),
ADD COLUMN     "enrichmentSource" JSONB,
ADD COLUMN     "enrichmentStatus" "EnrichmentStatus" NOT NULL DEFAULT 'NOT_ENRICHED';

-- CreateTable
CREATE TABLE "EnrichmentJob" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "status" "JobStatus" NOT NULL DEFAULT 'PENDING',
    "priority" INTEGER NOT NULL DEFAULT 2,
    "providersAttempted" JSONB,
    "resultSummary" JSONB,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "EnrichmentJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EnrichmentResult" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "status" "ProviderStatus" NOT NULL,
    "fieldsEnriched" JSONB,
    "rawResponse" JSONB,
    "creditsUsed" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "responseTimeMs" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EnrichmentResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EnrichmentFieldSource" (
    "id" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "fieldName" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "value" TEXT,
    "confidence" DOUBLE PRECISION,
    "enrichedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EnrichmentFieldSource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApiCreditUsage" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "creditsUsed" DOUBLE PRECISION NOT NULL,
    "operation" TEXT NOT NULL,
    "entityType" TEXT,
    "entityId" TEXT,
    "costUsd" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApiCreditUsage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApiCreditBudget" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "monthlyLimit" DOUBLE PRECISION NOT NULL,
    "alertThresholdPct" DOUBLE PRECISION NOT NULL DEFAULT 80,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApiCreditBudget_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DuplicateCandidate" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityIdA" TEXT NOT NULL,
    "entityIdB" TEXT NOT NULL,
    "matchType" "MatchType" NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "status" "DuplicateStatus" NOT NULL DEFAULT 'PENDING',
    "resolvedBy" TEXT,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DuplicateCandidate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeadScoringConfig" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "fieldWeights" JSONB,
    "engagementWeights" JSONB,
    "decayRate" DOUBLE PRECISION NOT NULL DEFAULT 0.05,
    "scoringModel" TEXT NOT NULL DEFAULT 'WEIGHTED',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LeadScoringConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeadScoreHistory" (
    "id" TEXT NOT NULL,
    "contactId" TEXT NOT NULL,
    "oldScore" INTEGER NOT NULL,
    "newScore" INTEGER NOT NULL,
    "reason" TEXT,
    "contributingFactors" JSONB,
    "scoredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeadScoreHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EnrichmentJob_tenantId_idx" ON "EnrichmentJob"("tenantId");

-- CreateIndex
CREATE INDEX "EnrichmentJob_status_idx" ON "EnrichmentJob"("status");

-- CreateIndex
CREATE INDEX "EnrichmentResult_jobId_idx" ON "EnrichmentResult"("jobId");

-- CreateIndex
CREATE INDEX "EnrichmentFieldSource_entityType_entityId_idx" ON "EnrichmentFieldSource"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "ApiCreditUsage_tenantId_idx" ON "ApiCreditUsage"("tenantId");

-- CreateIndex
CREATE INDEX "ApiCreditBudget_tenantId_idx" ON "ApiCreditBudget"("tenantId");

-- CreateIndex
CREATE INDEX "DuplicateCandidate_tenantId_idx" ON "DuplicateCandidate"("tenantId");

-- CreateIndex
CREATE INDEX "DuplicateCandidate_status_idx" ON "DuplicateCandidate"("status");

-- CreateIndex
CREATE UNIQUE INDEX "LeadScoringConfig_tenantId_key" ON "LeadScoringConfig"("tenantId");

-- CreateIndex
CREATE INDEX "LeadScoringConfig_tenantId_idx" ON "LeadScoringConfig"("tenantId");

-- CreateIndex
CREATE INDEX "LeadScoreHistory_contactId_idx" ON "LeadScoreHistory"("contactId");

-- AddForeignKey
ALTER TABLE "EnrichmentJob" ADD CONSTRAINT "EnrichmentJob_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EnrichmentResult" ADD CONSTRAINT "EnrichmentResult_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "EnrichmentJob"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApiCreditUsage" ADD CONSTRAINT "ApiCreditUsage_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApiCreditBudget" ADD CONSTRAINT "ApiCreditBudget_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DuplicateCandidate" ADD CONSTRAINT "DuplicateCandidate_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeadScoringConfig" ADD CONSTRAINT "LeadScoringConfig_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
