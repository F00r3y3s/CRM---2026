import { Worker, Job } from "bullmq";
import { ENRICHMENT_QUEUE_NAME } from "@/lib/queue/enrichment.queue";
import { connection } from "@/lib/queue/connection";
import { WaterfallEngine } from "@/lib/enrichment/waterfall.engine";
import { withTenant } from "@/lib/db/rls-prisma";
import { JobStatus, EnrichmentStatus } from "@prisma/client";
import { decrementCredit } from "@/lib/services/credit.service";

export const enrichmentWorker = new Worker(ENRICHMENT_QUEUE_NAME, async (job: Job) => {
  const { jobId, tenantId, contactId, companyId, input } = job.data;
  const db = withTenant(tenantId);
  
  await db.enrichmentJob.update({
    where: { id: jobId },
    data: { status: JobStatus.PROCESSING }
  });

  try {
    const creditResult = await decrementCredit(tenantId, "ENRICHMENT_API");
    if (!creditResult.success || creditResult.exhausted) {
      console.warn(`[enrichment] Tenant ${tenantId} credit check failed or exhausted. Skipping job.`);
      await db.enrichmentJob.update({
        where: { id: jobId },
        data: { status: JobStatus.FAILED, error: "Insufficient credits" }
      });
      return;
    }

    if (job.name === "ENRICH_CONTACT") {
      const { result, providersAttempted, fieldsEnriched } = await WaterfallEngine.enrichPerson(tenantId, contactId, input);
      
      const hasEnrichedData = Object.keys(fieldsEnriched).length > 0;
      
      const finalStatus = hasEnrichedData
        ? EnrichmentStatus.ENRICHED
        : providersAttempted.length > 0
        ? EnrichmentStatus.FAILED
        : EnrichmentStatus.NOT_ENRICHED;

      if (hasEnrichedData) {
        await db.contact.update({
          where: { id: contactId },
          data: {
            ...(result.email && { email: result.email }),
            ...(result.phone && { phone: result.phone }),
            ...(result.title && { title: result.title }),
            ...(result.linkedinUrl && { linkedinUrl: result.linkedinUrl }),
            ...(result.avatarUrl && { avatarUrl: result.avatarUrl }),
            enrichmentStatus: finalStatus,
            enrichedAt: new Date(),
          }
        });
      } else {
        await db.contact.update({
          where: { id: contactId },
          data: { enrichmentStatus: EnrichmentStatus.FAILED }
        });
      }

      await db.enrichmentJob.update({
        where: { id: jobId },
        data: {
          status: JobStatus.COMPLETED,
          completedAt: new Date(),
          providersAttempted,
          resultSummary: fieldsEnriched
        }
      });
      
    } else if (job.name === "ENRICH_COMPANY" && companyId) {
      const { result, providersAttempted, fieldsEnriched } = await WaterfallEngine.enrichCompany(tenantId, companyId, input);
      
      const hasEnrichedData = Object.keys(fieldsEnriched).length > 0;
      
      const finalStatus = hasEnrichedData
        ? EnrichmentStatus.ENRICHED
        : providersAttempted.length > 0
        ? EnrichmentStatus.FAILED
        : EnrichmentStatus.NOT_ENRICHED;

      if (hasEnrichedData) {
        await db.company.update({
          where: { id: companyId },
          data: {
            ...(result.revenue && { revenue: result.revenue }),
            ...(result.employeeCount && { employeeCount: result.employeeCount }),
            ...(result.industry && { industry: result.industry }),
            ...(result.headquarters && { headquarters: result.headquarters }),
            enrichmentStatus: finalStatus,
            enrichedAt: new Date(),
          }
        });
      } else {
        await db.company.update({
          where: { id: companyId },
          data: { enrichmentStatus: EnrichmentStatus.FAILED }
        });
      }

      await db.enrichmentJob.update({
        where: { id: jobId },
        data: {
          status: JobStatus.COMPLETED,
          completedAt: new Date(),
          providersAttempted,
          resultSummary: fieldsEnriched
        }
      });
    } else {
      console.warn(`[enrichment] Unsupported job name: ${job.name}`);
      await db.enrichmentJob.update({
        where: { id: jobId },
        data: { status: JobStatus.FAILED, error: `Unsupported job type: ${job.name}` }
      });
    }
  } catch (err: any) {
    if (job.attemptsMade >= (job.opts.attempts || 1) - 1) {
      // In production, log errors to Sentry
      await db.enrichmentJob.update({
        where: { id: jobId },
        data: {
          status: JobStatus.FAILED,
          error: err.message,
        }
      });
    }
    throw err;
  }
}, { 
  connection, 
  concurrency: 5,
  limiter: {
    max: 10,
    duration: 1000,
  }
});

enrichmentWorker.on('completed', job => {
  console.log(`[Worker] Job ${job.id} has completed!`);
});

enrichmentWorker.on('failed', (job, err) => {
  console.log(`[Worker] Job ${job?.id} has failed with ${err.message}`);
});
