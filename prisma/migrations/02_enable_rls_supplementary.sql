-- Supplementary RLS for models added in later Epics or identified during Stress Test
ALTER TABLE "EmailDraft" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Task" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "InAppNotification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Sequence" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SequenceStep" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SequenceSubscription" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CreditEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LeadScoreHistory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PipelineStage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TagAssociation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "EnrichmentResult" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "EnrichmentFieldSource" ENABLE ROW LEVEL SECURITY;

-- Apply tenant_isolation_policy to all

-- EmailDraft
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "EmailDraft";
CREATE POLICY "tenant_isolation_policy" ON "EmailDraft"
  AS PERMISSIVE FOR ALL TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

-- Task
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "Task";
CREATE POLICY "tenant_isolation_policy" ON "Task"
  AS PERMISSIVE FOR ALL TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

-- InAppNotification
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "InAppNotification";
CREATE POLICY "tenant_isolation_policy" ON "InAppNotification"
  AS PERMISSIVE FOR ALL TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

-- Sequence
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "Sequence";
CREATE POLICY "tenant_isolation_policy" ON "Sequence"
  AS PERMISSIVE FOR ALL TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

-- SequenceStep
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "SequenceStep";
CREATE POLICY "tenant_isolation_policy" ON "SequenceStep"
  AS PERMISSIVE FOR ALL TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

-- SequenceSubscription
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "SequenceSubscription";
CREATE POLICY "tenant_isolation_policy" ON "SequenceSubscription"
  AS PERMISSIVE FOR ALL TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

-- CreditEvent
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "CreditEvent";
CREATE POLICY "tenant_isolation_policy" ON "CreditEvent"
  AS PERMISSIVE FOR ALL TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

-- LeadScoreHistory
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "LeadScoreHistory";
CREATE POLICY "tenant_isolation_policy" ON "LeadScoreHistory"
  AS PERMISSIVE FOR ALL TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

-- PipelineStage
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "PipelineStage";
CREATE POLICY "tenant_isolation_policy" ON "PipelineStage"
  AS PERMISSIVE FOR ALL TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

-- TagAssociation
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "TagAssociation";
CREATE POLICY "tenant_isolation_policy" ON "TagAssociation"
  AS PERMISSIVE FOR ALL TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

-- EnrichmentResult
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "EnrichmentResult";
CREATE POLICY "tenant_isolation_policy" ON "EnrichmentResult"
  AS PERMISSIVE FOR ALL TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

-- EnrichmentFieldSource
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "EnrichmentFieldSource";
CREATE POLICY "tenant_isolation_policy" ON "EnrichmentFieldSource"
  AS PERMISSIVE FOR ALL TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));
