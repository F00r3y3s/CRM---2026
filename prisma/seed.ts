import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

// Clean, global system prisma client for the seed file
const prisma = new PrismaClient();

const FIRST_NAMES = ["Emma", "Liam", "Olivia", "Noah", "Sophia", "Jackson", "Ava", "Lucas", "Isabella", "Mateo"];
const LAST_NAMES = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez"];
const COMPANIES = ["Acme Corp", "Globex", "Initech", "Umbrella Corp", "Stark Ind", "Wayne Enterprises", "Massive Dynamic", "Cyberdyne", "Hooli", "Pied Piper"];
const INDUSTRIES = ["Technology", "Healthcare", "Finance", "Manufacturing", "Retail", "Education", "Enterprise Software", "Logistics"];
const DEAL_TITLES = ["Q3 Renewal", "Enterprise License Expansion", "Premium Support Package", "Cloud Migration Setup", "Data Warehouse Pilot"];

async function main() {
  console.log("🌱 Starting AINAR CRM Sandbox Seeding...");

  // Generate standard default password
  const hashedPassword = await bcrypt.hash("password123", 10);

  // Clear existing sandbox data in FK-safe dependency order.
  // Wrapped in try/catch so seeding can proceed on partially-migrated databases
  // (e.g. CreditEvent table may not exist if the migration hasn't been applied yet).
  const existingTenant = await prisma.tenant.findFirst({ where: { domain: "acmesandbox.com" } });
  if (existingTenant) {
    const tid = existingTenant.id;
    try {
      await prisma.creditEvent.deleteMany({ where: { tenantId: tid } });
    } catch { console.warn("⚠️  CreditEvent table not found — skipping (run `prisma migrate deploy`)."); }
    try {
      await prisma.sequenceSubscription.deleteMany({ where: { tenantId: tid } });
      await prisma.sequenceStep.deleteMany({ where: { sequence: { tenantId: tid } } });
      await prisma.sequence.deleteMany({ where: { tenantId: tid } });
    } catch { console.warn("⚠️  Sequence tables not found — skipping."); }
    try { await prisma.inAppNotification.deleteMany({ where: { tenantId: tid } }); } catch { /* not yet migrated */ }
    try { await prisma.task.deleteMany({ where: { tenantId: tid } }); } catch { /* not yet migrated */ }
    try { await prisma.emailDraft.deleteMany({ where: { tenantId: tid } }); } catch { /* not yet migrated */ }
    try { await prisma.leadScoreHistory.deleteMany({ where: { tenantId: tid } }); } catch { /* not yet migrated */ }
    try { await prisma.leadScoringConfig.deleteMany({ where: { tenantId: tid } }); } catch { /* not yet migrated */ }
    await prisma.activity.deleteMany({ where: { tenantId: tid } });
    await prisma.note.deleteMany({ where: { tenantId: tid } });
    await prisma.deal.deleteMany({ where: { tenantId: tid } });
    await prisma.lead.deleteMany({ where: { tenantId: tid } });
    try {
      await prisma.duplicateCandidate.deleteMany({ where: { OR: [{ contact: { tenantId: tid } }, { company: { tenantId: tid } }] } });
    } catch { /* not yet migrated */ }
    try {
      await prisma.tagAssociation.deleteMany({ where: { tenantId: tid } });
      await prisma.tag.deleteMany({ where: { tenantId: tid } });
    } catch { /* not yet migrated */ }
    await prisma.contact.deleteMany({ where: { tenantId: tid } });
    await prisma.company.deleteMany({ where: { tenantId: tid } });
    await prisma.pipelineStage.deleteMany({ where: { pipeline: { tenantId: tid } } });
    await prisma.pipeline.deleteMany({ where: { tenantId: tid } });
    try {
      await prisma.enrichmentResult.deleteMany({ where: { job: { tenantId: tid } } });
      await prisma.enrichmentJob.deleteMany({ where: { tenantId: tid } });
    } catch { /* not yet migrated */ }
    try { await prisma.auditLog.deleteMany({ where: { tenantId: tid } }); } catch { /* not yet migrated */ }
    try { await prisma.customFieldDef.deleteMany({ where: { tenantId: tid } }); } catch { /* not yet migrated */ }
    try {
      await prisma.apiCreditBudget.deleteMany({ where: { tenantId: tid } });
      await prisma.apiCreditUsage.deleteMany({ where: { tenantId: tid } });
    } catch { /* not yet migrated */ }
    await prisma.user.deleteMany({ where: { tenantId: tid } });
    await prisma.tenant.delete({ where: { id: tid } });
  }

  // 1. Create a Seed Tenant
  const tenant = await prisma.tenant.create({
    data: {
      name: "Acme Sandbox Workspace",
      domain: "acmesandbox.com",
      availableCredits: 1000,
    },
  });

  console.log(`✅ Created Sandbox Tenant: ${tenant.id}`);

  // 2. Create Default Users
  const adminOwner = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      name: "Admin User",
      email: "admin@acmesandbox.com",
      hashedPassword,
      role: "ADMIN",
    },
  });

  const repUser = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      name: "Sales Rep",
      email: "rep@acmesandbox.com",
      hashedPassword,
      role: "REP",
    },
  });

  console.log(`✅ Created Sandbox Users: ${adminOwner.email}, ${repUser.email}`);

  // 3. Setup Default Pipeline & Stages
  const pipeline = await prisma.pipeline.create({
    data: {
      tenantId: tenant.id,
      name: "Standard Sales",
      isDefault: true,
      stages: {
        create: [
          { name: "Discovery", sortOrder: 1, probability: 10, color: "#94A3B8" },
          { name: "Demo Completed", sortOrder: 2, probability: 30, color: "#60A5FA" },
          { name: "Proposal Sent", sortOrder: 3, probability: 60, color: "#FBBF24" },
          { name: "Negotiation", sortOrder: 4, probability: 80, color: "#F97316" },
          { name: "Closed Won", sortOrder: 5, probability: 100, color: "#34D399" },
        ],
      },
    },
    include: { stages: true },
  });

  console.log(`✅ Created Sales Pipeline with ${pipeline.stages.length} stages.`);

  // 4. Create Companies
  const companyIds: string[] = [];
  for (const cName of COMPANIES) {
    const comp = await prisma.company.create({
      data: {
        tenantId: tenant.id,
        name: cName,
        industry: INDUSTRIES[Math.floor(Math.random() * INDUSTRIES.length)],
        employeeCount: Math.floor(Math.random() * 500) + 10,
        revenue: Math.floor(Math.random() * 10000000) + 500000,
      },
    });
    companyIds.push(comp.id);
  }
  console.log(`✅ Created ${COMPANIES.length} base Companies.`);

  // 5. Create Contacts & Leads
  let contactIds: string[] = [];
  for (let i = 0; i < 20; i++) {
    const fName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
    const lName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
    const compId = companyIds[Math.floor(Math.random() * companyIds.length)];
    
    const contact = await prisma.contact.create({
      data: {
        tenantId: tenant.id,
        firstName: fName,
        lastName: lName,
        email: `${fName.toLowerCase()}.${lName.toLowerCase()}@example.com`,
        companyId: compId,
        ownerId: i % 2 === 0 ? adminOwner.id : repUser.id,
      },
    });
    contactIds.push(contact.id);
  }
  console.log(`✅ Populated Database with Contacts.`);

  // 6. Generate Deals and Pipeline State
  for (let i = 0; i < 15; i++) {
    const stage = pipeline.stages[Math.floor(Math.random() * pipeline.stages.length)];
    const contactId = contactIds[Math.floor(Math.random() * contactIds.length)];
    
    // Fetch contact to get company
    const targetContact = await prisma.contact.findUnique({ where: { id: contactId } });

    const recentActivityDays = Math.floor(Math.random() * 20);
    const score = 100 - (recentActivityDays * 2);

    await prisma.deal.create({
      data: {
        tenantId: tenant.id,
        pipelineId: pipeline.id,
        stageId: stage.id,
        contactId: contactId,
        companyId: targetContact?.companyId,
        ownerId: i % 2 === 0 ? adminOwner.id : repUser.id,
        title: `${targetContact?.firstName}'s ${DEAL_TITLES[Math.floor(Math.random() * DEAL_TITLES.length)]}`,
        value: Math.floor(Math.random() * 90000) + 5000,
        priorityScore: Math.min(Math.max(score, 10), 100),
        activities: {
          create: {
            tenantId: tenant.id,
            type: "TASK", 
            subject: "Initial Outreach",
            body: "Sent initial outreach email. Prospect showed high intent.",
            date: new Date(Date.now() - (recentActivityDays * 86400000)),
            contactId: contactId,
          }
        }
      },
    });
  }

  console.log(`✅ Embedded Active Deals across Pipeline Stages.`);
  console.log("==========================================");
  console.log("🎉 Seeding Complete! Development Environment Ready.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
