-- Enable RLS for all core tenant-aware tables
ALTER TABLE "Company" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Contact" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Lead" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Pipeline" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Deal" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Activity" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Note" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Tag" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CustomFieldDef" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "EnrichmentJob" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ApiCreditUsage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ApiCreditBudget" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DuplicateCandidate" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LeadScoringConfig" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Tenant" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;

-- Dynamic Policy Helper: Allows access if rls.tenant_id is NULL (system context) or matches record tenant_id
-- We use a function-wrapped check to avoid repetition and ensure performance.

-- Tenant Policy
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "Tenant";
CREATE POLICY "tenant_isolation_policy" ON "Tenant"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR id = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR id = current_setting('rls.tenant_id', true));

-- User Policy
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "User";
CREATE POLICY "tenant_isolation_policy" ON "User"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

-- Standard Tables Policies
DROP POLICY IF EXISTS "tenant_isolation_policy" ON "Company";
CREATE POLICY "tenant_isolation_policy" ON "Company"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

DROP POLICY IF EXISTS "tenant_isolation_policy" ON "Contact";
CREATE POLICY "tenant_isolation_policy" ON "Contact"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

DROP POLICY IF EXISTS "tenant_isolation_policy" ON "Lead";
CREATE POLICY "tenant_isolation_policy" ON "Lead"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

DROP POLICY IF EXISTS "tenant_isolation_policy" ON "Pipeline";
CREATE POLICY "tenant_isolation_policy" ON "Pipeline"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

DROP POLICY IF EXISTS "tenant_isolation_policy" ON "Deal";
CREATE POLICY "tenant_isolation_policy" ON "Deal"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

DROP POLICY IF EXISTS "tenant_isolation_policy" ON "Activity";
CREATE POLICY "tenant_isolation_policy" ON "Activity"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

DROP POLICY IF EXISTS "tenant_isolation_policy" ON "Note";
CREATE POLICY "tenant_isolation_policy" ON "Note"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

DROP POLICY IF EXISTS "tenant_isolation_policy" ON "Tag";
CREATE POLICY "tenant_isolation_policy" ON "Tag"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

DROP POLICY IF EXISTS "tenant_isolation_policy" ON "CustomFieldDef";
CREATE POLICY "tenant_isolation_policy" ON "CustomFieldDef"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

DROP POLICY IF EXISTS "tenant_isolation_policy" ON "AuditLog";
CREATE POLICY "tenant_isolation_policy" ON "AuditLog"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

DROP POLICY IF EXISTS "tenant_isolation_policy" ON "EnrichmentJob";
CREATE POLICY "tenant_isolation_policy" ON "EnrichmentJob"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

DROP POLICY IF EXISTS "tenant_isolation_policy" ON "ApiCreditUsage";
CREATE POLICY "tenant_isolation_policy" ON "ApiCreditUsage"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

DROP POLICY IF EXISTS "tenant_isolation_policy" ON "ApiCreditBudget";
CREATE POLICY "tenant_isolation_policy" ON "ApiCreditBudget"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

DROP POLICY IF EXISTS "tenant_isolation_policy" ON "DuplicateCandidate";
CREATE POLICY "tenant_isolation_policy" ON "DuplicateCandidate"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));

DROP POLICY IF EXISTS "tenant_isolation_policy" ON "LeadScoringConfig";
CREATE POLICY "tenant_isolation_policy" ON "LeadScoringConfig"
  AS PERMISSIVE FOR ALL
  TO public
  USING (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true))
  WITH CHECK (current_setting('rls.tenant_id', true) IS NULL OR "tenantId" = current_setting('rls.tenant_id', true));
