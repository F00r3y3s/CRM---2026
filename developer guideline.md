# AINAR Smart CRM: Developer Onboarding & Architecture Guide

Welcome to the AINAR Smart CRM engineering team! This document serves as your definitive guide to understanding our monolithic architecture, development workflows, database patterns, and testing conventions. 

**AINAR** is a multi-tenant, high-performance customer relationship management platform deeply augmented by artificial intelligence, automated drip sequences, and cross-channel enrichment. 

---

## 1. Architectural Overview

The platform uses a **Next.js 16 App Router Monolith** combined with isolated background execution workers. We optimize for type-safety and strict workspace sandboxing across every layer.

### Core Stack
- **Framework:** Next.js 16 (App Router + Server Actions)
- **Language:** TypeScript
- **Database:** PostgreSQL (via Prisma ORM)
- **Background Jobs:** BullMQ + Redis
- **Authentication:** Next-Auth v5 (Auth.js) combined with JWTs
- **Styling:** Tailwind CSS V4 + Radix UI + GSAP Animations
- **Rich Text:** TipTap
- **Drag & Drop:** `@hello-pangea/dnd`
- **Charts:** Recharts

### Execution Boundaries
1. **The Web Tier:** Handles user interaction, rendering standard React components.
2. **The Server Action Tier:** Replaces typical REST REST APIs. We enforce validation, role checks, and Row-Level Security explicitly within Server Actions.
3. **The Worker Tier (`/src/workers`):** Standalone Node processes that handle async processing. These run completely disconnected from the Web runtime. They manage API calls (Enrichment), drip campaign sequencing, overnight metric sweeps (Lead Scoring), and webhook ingestion.

---

## 2. Multi-Tenancy & Row-Level Security (RLS)

Every query inside AINAR **must** be sandboxed so that one workspace/tenant cannot ever leak data into another workspaces' UI.

### The Golden Rule of Prisma
You will almost **never** import `prisma` directly. Always use the `prismaWithTenant` wrapper context. 

```typescript
// ❌ DANGEROUS: Cross-tenant data leak risk
import { prisma } from "@/lib/db/prisma";
const data = await prisma.deal.findMany();

// ✅ CORRECT: Sandboxed Execution
import { prismaWithTenant } from "@/lib/db/rls-prisma";
const db = prismaWithTenant(session.user.tenantId);
const data = await db.deal.findMany(); 
```
*Note: The only exceptions are cross-tenant Background Workers (like the Lead Scoring sweep) executing raw sweeps across the platform via `systemPrisma`.*

---

## 3. Epics & Business Capabilities

We just completed our foundational Phase 1 Engineering Sprint. AINAR currently leverages 7 interconnected feature Epics:

**Epic 1: Workspace & Identity** 
Multi-tenant auth gates, workspace partitioning, JWT verification logic. 

**Epic 2: Core System of Record** 
Contacts, Companies, Deals, and our polymorphic Activity timeline schemas. Deals are navigated via interactive Kanban views utilizing `useOptimistic` for instantaneous UI updates despite network latency.

**Epic 3: AI Synthesis & Data Enrichment** 
Event-driven synchronization logic connecting Apollo/Hunter to enrich blank Contacts asynchronously via BullMQ jobs. Generates live Briefing Reports mapping context.

**Epic 4: Collaboration & Mentioning** 
Rich-Text (`TipTap`) integration supporting Slash Commands alongside an `@` mention notification routing pipeline scaling across the app navigation bells and async emails. 

**Epic 5: Automated Drip Sequencing** 
Canvas builders tracking DAG sequence campaigns executing time-delayed queues with native "Intelligent Halting" when user replies are ingested.

**Epic 6: Real-Time Analytics & Scoring** 
Nightly automated sweeps scoring Deal Priority parameters based on velocity and freshness, paired with React-rendered Funnel/Aggregation views.

**Epic 7: Credit Metrology Engine** 
Atomic SAAS tracking restricting expensive cross-platform queries (e.g. enrichment requests) behind workspace credit limits, with admin visual gating dashboards.

---

## 4. Engineering Standards & Workflows

### Server Actions
Every Server Action must return a strongly typed discriminating union pattern so the client can natively manage errors without try-catch blocks:

```typescript
// Standard Server Response Signature
type ActionResponse<T> = 
  | { success: true; data: T } 
  | { success: false; error: string };
```

### Background Queues (`BullMQ`)
1. Add new queue bindings to `@/lib/queue/connection.ts` to ensure we maintain single multiplexed pooling.
2. Initialize background jobs decoupled from user actions. 
3. *Never* import UI components or `headers()` into a Worker node; they will violently crash the execution runner since workers are headless.

### Client States
We avoid global state (Redux/Zustand) unless absolutely mandatory.
Favor native Next.js Server Components pushing payload props into Client Interactive Islands, relying on React 19's `useOptimistic` hooks for interactions.

---

## 5. Local Setup & Execution

### Environment Booting
First, initialize our infrastructure arrays via Docker:
```bash
docker compose up -d postgres redis
```

### Seeding Dummy Data 
We have a massive sandbox initialization generator mapping simulated Pipelines, Score Arrays, Deals, and Users.

```bash
npx prisma db seed
```
*(Your default user logic is `admin@acmesandbox.com` using `password123`).*

### Execution
Run the web layer and background worker matrices actively in parallel:
```bash
npm run queue:workers & npm run dev
```

### Testing (Playwright)
End to End Testing logic executes via Microsoft Playwright against active instances.
We use a global configuration that auto-bypasses JWT hurdles:
```bash
npx playwright test --ui
```

---
*Generated by the AINAR Platform Core Engineering Team.*
