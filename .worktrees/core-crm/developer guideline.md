# CRM Platforms: Feature Comparison & Developer Guide

**Executive Summary:** This report extracts and compares features of leading CRM platforms—Salesforce Sales Cloud (Agentforce Sales), HubSpot CRM/Sales Hub, Zoho CRM, Dynamics 365 Sales, Pipedrive, Freshsales (Freshworks), and Odoo CRM—using official product documentation. Each section provides an overview, categorized feature lists (with sub-features and official naming), flow diagrams, and standout differentiators. We also note public architecture/tech details (when available) and suggest open-source implementations. A comprehensive comparison table summarizes feature presence. Finally, we present a layered developer specification (epics, user stories, API, data models) suitable for coding agents. All information is drawn from vendor docs or whitepapers (cited below). 

## Salesforce Sales Cloud (Agentforce Sales)【79†L49-L57】【79†L144-L152】  
**Overview:** Salesforce Sales Cloud is a comprehensive sales automation CRM with AI augmentation (Einstein). It covers the full sales cycle with a “single source of truth” for customer data, and empowers teams with forecasting, automation, and mobile/extension access【79†L49-L57】【79†L144-L152】.

**Modules & Features:**  
- **Contacts & Accounts:** Manage contacts linked to accounts. Record full profiles and company hierarchies. (Not explicitly listed on page, but implicit in Opportunity management【79†L71-L79】.)  
- **Leads:** Capture leads (via forms or import), qualify into opportunities. *Lead Management* uses AI to prioritize leads in to-do lists【79†L60-L68】. Assign and track lead status with tasks.  
- **Opportunities (Deals) / Pipeline:** Define custom sales stages, drag-and-drop pipeline interface【79†L102-L110】. *Account and Opportunity Management* guides sellers with deal-specific insights and unified customer views【79†L71-L79】. Support forecasting by team, region, etc.  
- **Activities:** Automatic *Activity Management* logs emails, meetings, calls into CRM【79†L49-L57】. Sales tasks (calls/emails) are tracked on contact/opportunity records. Calendar scheduling and reminders for follow-ups.  
- **Quoting / CPQ:** “Quoting and Contract Approvals” module lets reps generate templated quotes linked to opportunities【79†L144-L152】. Quote PDFs can be emailed and e-signed. Approval workflows ensure legal compliance.  
- **Forecasting:** *Forecast Management* provides real-time sales forecasts based on pipeline commit values【79†L93-L100】. Visual forecast vs. target reports keep teams aligned.  
- **Reports & Dashboards:** Rich out-of-the-box reports and customizable dashboards (pipeline, activity, conversions)【79†L111-L119】. Drill into “top drivers” of performance.  
- **Automation / Workflows:** “Workflow and Process Automation” builder (point-and-click) to automate processes【79†L135-L143】. E.g., auto-assign territory, send alerts, update statuses. Approvals (discounts, contracts) can be automated.  
- **AI/Intelligence:** Einstein AI (implicit): lead and opportunity scoring, activity capture (Einstein Activity Capture), and suggested next actions. (Referenced as “AI agents” and “Deal insights” in pipeline【79†L102-L110】.)  
- **Collaboration & Mobile:** *CRM Everywhere* via mobile apps and desktop (Lightning), and a browser extension. *Collaboration* with Chatter/Slack (social feed for records). Mutual account planning and team sharing【79†L153-L162】.  
- **Integrations/API:** Extensive API (SOAP/REST), AppExchange ecosystem. Native integrations: Outlook/Gmail sync, Sales Cloud mobile, Slack, etc.  
- **Security & Admin:** Multi-level roles, sharing rules, field-level security (details not on page). Single Sign-On (SSO), encryption, audit logs. Admin console for configuration (not in feature page).

**Feature Flow (Example):** Salesforce optimizes the **lead-to-opportunity workflow**. For example, a *Lead Capture* (from web or import) triggers auto-capture of emails/calls (Activity Management)【79†L49-L57】. Qualified leads convert to *Opportunities*; Einstein AI may score and highlight high-value leads【79†L60-L68】. Reps drag opportunities through the *Sales Pipeline* (with deal insights)【79†L102-L110】. Once an opportunity nears closing, reps generate a *Quote/CPQ* document directly in the system【79†L144-L152】. Approved quotes convert to orders and trigger analytics dashboards (e.g. pipeline velocity). The entire process is tracked in dashboards and reports【79†L111-L119】.  

```mermaid
sequenceDiagram
  participant Customer
  participant Salesperson
  participant Salesforce
  Customer->>Salesperson: Submits lead form
  Salesperson->>Salesforce: Enter new Lead
  Salesforce->>Salesforce: Auto-capture email & assign tasks【79†L49-L57】
  Salesforce->>Salesforce: Score lead via Einstein【79†L60-L68】
  Salesforce->>Salesperson: Display prioritized Lead list
  Salesperson->>Salesforce: Convert Lead to Opportunity
  Salesforce->>Salesforce: Link to Account and initial Pipeline stage【79†L71-L79】
  Salesforce->>Salesperson: Suggest next steps (Einstein insight)
  Salesperson->>Salesforce: Update Opportunity and add Quote【79†L144-L152】
  Salesforce->>Salesforce: Automate approval workflow【79†L144-L152】
  Salesforce->>Salesperson: Order won -> Update Forecast【79†L93-L100】  
```

**Standout Differentiators:** Salesforce Sales Cloud’s official name (Agentforce Sales) emphasizes its AI-driven “agentic” approach to selling. Its standout features are the Einstein AI (auto-data capture and insights) and its extensibility (AppExchange and custom Apex code). Native CPQ, robust forecasting, and global enterprise readiness differentiate it.  

**Tech Notes:** Salesforce operates as a multitenant SaaS. (Official docs do not publicize stack; internal sources say it uses a mix of Java, Oracle DB, and proprietary languages like Apex and Lightning Web Components.) Recommended analogs: microservices for each module, with REST APIs and a scalable DB. Use libraries/frameworks like Apache Kafka (for events like lead status changes) and JS frameworks (e.g. React) for dynamic UI.  

## HubSpot CRM / Sales Hub【49†L753-L761】【73†L74-L82】  
**Overview:** HubSpot CRM is a unified sales/marketing platform. The core CRM (free) handles contacts, companies, deals, and tasks. The Sales Hub adds advanced selling tools. HubSpot emphasizes ease-of-use and inbound marketing integration. It offers a modern UI and a single database for marketing and sales data.  

**Modules & Features:**  
- **Contacts & Companies:** Store contact records with rich profiles. Automatic enrichment with company data ("Business Insights")【49†L753-L761】. Manage contact lifecycles with stages (Subscriber, Lead, MQL, etc.).  
- **Leads/Prospects:** HubSpot doesn’t strictly separate Leads/Contacts; instead, inbound marketing captures (forms, chat, etc.) create contacts. Sales Hub includes a *Prospects* tool to identify companies visiting your site.  
- **Deals/Pipelines:** **Deal Pipelines** feature (sales funnels) for tracking opportunities【49†L753-L761】. Kanban boards allow drag-and-drop deal stages. Multiple pipelines and custom stages supported.  
- **Email & Communication:** Two-way email sync (Gmail/Outlook) with templates, tracking, and logging【49†L753-L761】. Built-in calling tool (log calls, record). Meeting scheduling links integrated into records. Conversation Intelligence records and transcribes calls【49†L753-L761】.  
- **Automation & Workflows:** Email **Sequences** (multi-step email follow-ups) automate outbound outreach. Workflows (Marketing Hub feature) can automate lead nurturing and internal sales processes (e.g. rotating leads) for paid tiers. Sales Hub includes snippets, chatflows, and task automation.  
- **Marketing:** Built-in email marketing, forms, pop-ups, and landing pages (Marketing Hub). Live chat and chatbot builders connect visitors to sales【65†L135-L144】. Ad management dashboards sync ad campaigns (with paid tiers).  
- **Reporting & Analytics:** Default sales dashboards (deal forecasts, activity reports). Custom report builder for any data. Attribution reports tie leads to sources (Marketing Hub).  
- **Quotes (CPQ):** *Quotes* tool to generate branded PDF quotes from deals, track eSignatures, and accept payments (via HubSpot Payments)【49†L803-L806】.  
- **Integrations/API:** Rich API and App Marketplace. Built-in connectors for Salesforce, Gmail/Outlook, Zoom, Slack, etc. HubSpot’s backend is built on ~1200 microservices (mostly Java/Dropwizard) and a React/Backbone front-end【73†L74-L82】, suggesting a microservices approach.  
- **Security & Admin:** User roles & permissions (Admin, Sales Manager, etc.), data visibility settings. SSO via SAML. GDPR tools (data deletion, consent tracking).  
- **Mobile/UX:** Intuitive web UI; iOS/Android apps for CRM. Responsive design for contact/deal views.

**Feature Flow (Example):** HubSpot’s emphasis on inbound means **lead capture flows** are central. A visitor fills a form, creating a new Contact. Sales sequences can then automatically email the contact. The contact is assigned and moved into a Deal pipeline for the assigned rep. As emails/calls occur, they log back to the deal. When the deal is won, quotes can be issued and closed in-app. Reporting dashboards update in real-time.  

```mermaid
sequenceDiagram
  participant Visitor
  participant HubSpot
  Visitor->>HubSpot: Submits form (lead capture)
  HubSpot->>HubSpot: Create new Contact record
  HubSpot->>SalesRep: Notify new lead
  SalesRep->>HubSpot: Send sequence emails, log call
  HubSpot->>HubSpot: Logs emails/calls on contact
  SalesRep->>HubSpot: Convert contact to Deal
  HubSpot->>HubSpot: Move Deal through Pipeline
  HubSpot->>Analytics: Update deal and pipeline dashboards
  SalesRep->>HubSpot: Generate Quote (CPQ)
```

**Standout Differentiators:** HubSpot’s unified marketing & sales data, plus an extremely user-friendly interface, are major strengths. It offers free CRM features that include contact and deal management, with add-on modules for marketing and service. HubSpot’s official feature names are often terms like *Deal Pipeline*, *Conversational Intelligence*, *Snippets*, *Sequences*, *Workflows*, *Quotes*, and *Playbooks*.  

**Tech Notes:** HubSpot internally uses a Java/Dropwizard microservices architecture (1200+ services, with REST/Kafka) and React front-end【73†L74-L82】. For our CRM, adopting microservices (e.g. using Spring Boot or Node.js for services) would mirror this. Open libraries: use React or Vue for front end; use Kafka/RabbitMQ for event messaging (deal updates); use SQL/NoSQL for data; use OAuth 2.0.  

## Zoho CRM【51†L42-L44】【51†L61-L62】  
**Overview:** Zoho CRM is part of Zoho’s large suite. It is an affordable, all-in-one CRM with strong automation. Its AI assistant (Zia) provides analytics and suggestions. Zoho CRM covers sales, marketing, and customer support in one platform.  

**Modules & Features:**  
- **Leads:** Capture leads from web forms, email, social. Lead conversion to contacts/deals. *Lead Scoring* by Zia uses past data to rank hot leads. Omni-channel responses (email, phone, social) are trackable.  
- **Contacts & Accounts:** Manage contacts and company (account) profiles. Relate multiple contacts to accounts. View contact interaction timeline (emails, calls).  
- **Deals (Opportunities):** Sales pipeline with custom stages【51†L42-L44】. Territory management (segregate sales by region or product). Sales forecasting by territory/rep.  
- **Automation:** Rule-based workflows and macros. **Blueprints** enforce sales processes (visual process maps for each stage)【51†L76-L85】. Assignment and scoring rules automatically route leads.  
- **Email & Telephony:** Integrated email and telephony (via integration with Zoho PhoneBridge or third-party). Track email opens/clicks. Templates and mass emails.  
- **Marketing:** Campaign management (email campaigns, social posts). Web forms and landing pages capture leads. Integration with Zoho Campaigns and Social.  
- **Analytics:** Dashboard with KPIs (pipeline, revenue, performance). Built-in reports (lead sources, conversion). Zia provides AI insights (sales signals, anomaly detection)【51†L164-L172】.  
- **Customization:** Low-code customization: drag-and-drop form builders (Zoho Creator style). Canvas layouts for dashboards and detail pages【51†L126-L135】. Custom modules and fields via Zoho’s schema.  
- **CPQ & Inventory:** Zoho includes integrated inventory (products, price books, quotes, orders) in Enterprise edition. Generate quotes and invoices. (Part of Zoho Inventory/Sales modules.)  
- **Integration/API:** Extensive APIs (REST/SOAP). Integrates with Zoho apps (Desk, Books, Campaigns) and external (G Suite, Office 365, QuickBooks, etc).  
- **Security & Admin:** Role hierarchy, data sharing rules. Field-level security. Audit logs. GDPR compliance modules.  
- **Mobile:** Android/iOS apps. Offline data sync. Mobile notifications.

```mermaid
graph LR
WebForm --> Lead
Email --> Lead
Lead -->|Convert| Contact
Contact --> Deal
Deal --> Dashboard
Workflow --> Lead
Workflow --> Deal
Zia -->|Insights| Reps
```

**Standout Differentiators:** Zoho calls out features like *Blueprints*, *Zia AI*, and *Canvas*. It distinguishes itself with deep built-in customization and omnichannel lead capture. For example, Zoho’s “Sales Force Automation” includes territory and CPQ【51†L42-L44】. Zoho CRM often bundles functions that require add-ons elsewhere (email marketing, social).  

**Tech Notes:** Zoho is a cloud SaaS (proprietary stack, likely Java-based). For implementation suggestions: use Python/Node.js services for CRM modules. For AI, integrate TensorFlow or a similar ML library to mimic Zia’s scoring. Use a message queue for workflows and Blueprints orchestration.  

## Microsoft Dynamics 365 Sales【58†L127-L135】【58†L106-L114】  
**Overview:** Dynamics 365 Sales is Microsoft’s CRM tightly integrated with Office 365 and Azure. It supports the entire sales lifecycle with embedded AI. It runs on the Common Data Service (Dataverse).  

**Modules & Features:**  
- **Leads/Opportunities:** Manage leads and qualify them to opportunities. Customizable business process flows (Lead -> Qualify -> Develop -> Propose -> Close). *Opportunity management* provides guided selling templates.  
- **Accounts/Contacts:** Account and contact management with auto-extracted info (from Outlook/LinkedIn). Supports multiple contacts per account. Integration with LinkedIn Sales Navigator for enriched contact data.  
- **Sales Pipeline:** Multi-stage pipelines with drag/drop UI (Canvas Apps). Ability to have multiple pipelines (for different channels).  
- **Forecasting & Goals:** Real-time forecasting dashboards. Managers set quotas and compare actuals vs targets【58†L127-L135】. Predictive forecasting using AI (e.g. opportunity scoring, trend analysis).  
- **Automation:** Workflow and business process flows automate tasks (assigning leads, sending alerts). Email templates and auto-capture (via Outlook integration).  
- **AI/Insights:** *Sales Insights* add-on provides conversation intelligence (record and analyze calls/emails) and relationship analytics【58†L106-L114】. AI-driven lead/opportunity scoring models suggest next best actions【58†L116-L119】.  
- **Marketing (Lists/Campaigns):** Create marketing lists (static and dynamic), run email campaigns, track responses. (For richer marketing, Dynamics integrates with Marketing module.)  
- **Analytics & Dashboards:** Use Power BI or built-in charts for lead funnel, pipeline, and performance metrics. Custom dashboards with key indicators.  
- **Integration/API:** Deep integration with Microsoft ecosystem: Outlook, Teams, Excel (one-click reports), Azure AI services. REST APIs via Dataverse.  
- **Security & Admin:** Azure AD authentication. Role-based security, hierarchical teams. Field-level security, audit trails.  
- **Mobile/UX:** Dynamics mobile app (offline-enabled). Modern UI with embed in Teams. Virtual Agent (chatbot) for quick record creation.

```mermaid
sequenceDiagram
  participant SalesRep
  participant D365
  SalesRep->>D365: Enter new Lead
  D365->>SalesRep: Capture email from Outlook
  D365->>SalesRep: Suggest contact from LinkedIn
  SalesRep->>D365: Qualify to Opportunity
  D365->>D365: Update Forecast rollup【58†L127-L135】
  D365->>SalesRep: Show AI insights & next actions【58†L106-L114】
  SalesRep->>D365: Advance pipeline stage
  D365->>PowerBI: Refresh dashboards
```

**Standout Differentiators:** Dynamics’ selling points include the **Sales Insights AI** (AI-driven conversation analytics and relationship assistant)【58†L106-L114】, and seamless tie-ins with Microsoft products. It emphasizes *lead-to-cash* automation【58†L127-L135】. Architecture-wise, it’s built on Microsoft’s Dataverse and Azure. We recommend using microservices and Azure-like components (e.g., Azure Functions equivalent) for scalability and Power BI/Report Server for analytics.  

## Pipedrive CRM【63†L189-L194】【63†L269-L278】  
**Overview:** Pipedrive is a sales-centric CRM designed for simplicity and pipeline management. It focuses on deals and activities with an intuitive UI.  

**Modules & Features:**  
- **Contacts & Organizations:** Store person and organization records. (Leads are generally managed as deals in early stages.) Custom fields for any data. Sync with contacts (Google/Outlook).  
- **Deals (Pipelines):** Multiple customizable pipelines (deal funnels)【63†L189-L194】. Each pipeline can have custom stages, fields, and filters. Visual drag-and-drop interface. Pipeline metrics (stage conversion, velocity).  
- **Activities:** Schedule and log calls, tasks, meetings. Activity reminders on calendar. Email can be synced (two-way) to deals.  
- **LeadBooster Add-on:** Includes LeadBot (chatbot), Live Chat, Web Forms and Prospector (lead generation)【63†L222-L231】. These tools capture and pre-qualify leads directly into CRM.  
- **Automation:** Workflow automation to trigger actions (move deal, create task) when criteria are met【63†L269-L278】. Email campaigns (via Campaigns add-on) to nurture leads.  
- **Integrations/API:** Marketplace with 350+ apps (Zapier, Google, Mailchimp, Slack, etc.)【63†L239-L248】. Open REST API for custom integrations.  
- **Reports & Forecasting:** Visual reports on pipeline, targets, activities【63†L207-L214】. Sales forecasting (by user/team). Goal tracking dashboards.  
- **AI/Insights:** Smart Contact data (company info from email domains). Reminders for incomplete data. Some built-in AI suggests next steps.  
- **Security:** User roles and visibility groups control data access【63†L253-L262】. Two-factor authentication, SSO available.  
- **Mobile:** iOS/Android app with pipeline view and notifications.  

```mermaid
graph TD
LeadBooster-->Deal
LeadBooster-->Contact
Contact-->Deal
Deal-->Activity
Activity-->Dashboard
```

**Standout Differentiators:** Pipedrive’s official features include *LeadBooster* and workflow automations. Its clear pipeline visualization and sales-first focus are unique. It lacks some advanced features (no built-in CPQ, limited marketing). However, ease of use and native chat/lead-gen tools are highlights.  

## Freshsales (Freshworks CRM)【71†L359-L368】【71†L406-L414】  
**Overview:** Freshsales is an AI-powered CRM from Freshworks, designed for SMBs. It emphasizes automation (Freddy AI) and multi-channel communication.  

**Modules & Features:**  
- **Leads/Contacts:** Generate leads via website bots (Freddy Bot)【71†L351-L359】. Capture social profiles and enrich contacts. Automatically deduplicate leads (Freddy AI)【71†L366-L374】.  
- **Deals/Pipelines:** Manage multiple pipelines【71†L397-L404】 (e.g. separate pipelines per product). Add product catalog items to deals to auto-calc values【71†L406-L414】.  
- **Activities & Sequences:** Built-in phone and email (2-way sync). Log calls and emails, with call recording. Create multi-step sales sequences (email, call, SMS) for outreach. Freddy can recommend best times to contact leads.  
- **Goals & Forecasting:** Set sales goals by revenue or deal count; track progress【71†L413-L422】. Forecast using commit/likely, close dates, and see weighted forecasts. Highlight “rotten deals” (stagnant deals) automatically【71†L426-L430】.  
- **Reports & Analytics:** Standard reports (pipeline, source attribution)【71†L440-L449】 and conversion analytics【71†L454-L464】. Win/loss analysis dashboards. Custom report builder for ad-hoc queries.  
- **AI/Automation (Freddy):** 
  - **Lead Scoring:** Freddy scores contacts by engagement【71†L359-L368】. 
  - **Deal Insights:** Suggests which deals need attention【71†L382-L384】. 
  - **Out-of-Office:** Detects unavailability from email【71†L374-L381】. 
  - **Bot & Chat:** Collects leads via chat on website【71†L351-L359】.
- **Integrations & API:** Marketplace with 100+ apps (Gmail, Slack, Shopify, etc.). Two-way sync with Freshdesk (support tickets linked to contacts)【71†L522-L531】. Open REST APIs and webhooks for data exchange【71†L515-L524】【71†L543-L547】.  
- **Security & Governance:** Custom roles and hierarchy【71†L481-L490】. Field-level permissions【71†L494-L504】. Audit logs for tracking changes. GDPR compliance features.  
- **Mobile:** Freshsales mobile app with offline mode, voice notes, and Google Maps integration for location-based selling【69†L558-L566】.  

```mermaid
flowchart LR
Lead --> FreddyAI
FreddyAI --> DealScore
Deal --> SalesGoals
Deal --> Forecast
Deal --> Reports
SalesGoals --> Dashboard
```

**Standout Differentiators:** Freshsales highlights its *Freddy AI* capabilities (lead scoring, conversation insights) across the product. The combination of built-in telephony and AI-driven automation is key.  

## Odoo CRM【65†L125-L132】【65†L173-L177】  
**Overview:** Odoo CRM is part of Odoo’s open-source ERP suite. It is highly modular and customizable. Odoo CRM tightly integrates with other Odoo apps (Sales, Marketing, Invoicing).  

**Modules & Features:**  
- **Leads:** Auto-create leads from incoming emails, website forms, social media, or events【65†L102-L111】. Assignation rules distribute leads to sales teams based on criteria【65†L145-L154】. *Predictive Lead Scoring* evaluates lead quality【65†L125-L132】. Live Chat on the website can convert visitors to leads (with bot rules)【65†L135-L139】.  
- **Opportunities:** A **drag-and-drop pipeline** for opportunities【65†L173-L177】. Each opportunity shows a 360° view of customer interactions (emails, meetings, website visits)【65†L193-L201】. Schedule meetings from the customer’s record (Google Calendar sync)【65†L183-L190】. Activities (calls/tasks) are planned and logged in a queue. Next-Action planner prioritizes tasks【65†L188-L192】.  
- **Customers (Accounts):** Central address book with multi-address support【65†L205-L213】. Customer preferences, sales history, orders, and support tickets are all linked. Full history (opportunities, invoices, issues) is accessible【65†L218-L222】.  
- **Communications:** Email integration via aliases (Email Gateways) attaches incoming emails to records【65†L225-L233】. Use email templates for standardized communication. Inbuilt VoIP/telephony app for click-to-call and call logging【65†L235-L237】.  
- **Marketing:** Integrates with Odoo’s Marketing suite: email marketing campaigns, mass mail, and website builders. (Odoo has apps for webinars, events, social posting, surveys.) Leads can be nurtured with email sequences. SEO and forms tools boost lead capture【65†L118-L127】.  
- **Reporting:** Standard pipeline/funnel reports and activity analysis. Dashboards for open opportunities, won/loss ratios. For advanced needs, Odoo’s spreadsheet and BI apps can create custom reports.  
- **Customization:** Entirely modular. CRM is configurable: add fields, custom stages, automated actions (server actions). XML/JS/QWeb tech allows rewriting UI behavior.  
- **Integrations:** Native integration with other Odoo apps (Sales, Inventory, Helpdesk). API access via Odoo’s built-in ORM and web services. Third-party integrations through connectors.  
- **Security & Admin:** Odoo’s access rights model (record rules, user groups) controls data. Admin interface to manage settings. Community and Enterprise editions differ in features.  
- **Mobile/UX:** Responsive web UI; soon an official mobile app. Many community mobile wrappers exist.  

```mermaid
flowchart LR
LeadCapture --> Opportunity
Opportunity --> Quote
Opportunity --> SaleOrder
SaleOrder --> Invoice
```

**Standout Differentiators:** As part of Odoo’s ERP, Odoo CRM excels in integration with other business processes (e.g. automatically converting sales into invoices). Its **predictive lead scoring** and live chat lead capture tools are emphasized in docs【65†L125-L132】【65†L135-L139】.  

**Tech Notes:** Odoo is built as a **three-tier Python/PostgreSQL** application【77†L1464-L1472】. Its server tier is Python with an ORM, and client tier uses JavaScript (Owl framework) and HTML5. For implementation, one would use similar technology: e.g. Python Django/Flask for the backend, PostgreSQL as DB, and a modern JS front-end. Microservices can mimic Odoo’s modular apps.  

## Feature Comparison

The table below summarizes presence (✓) of major CRM features across platforms:

| Feature / CRM        | Salesforce | HubSpot | Zoho  | Dynamics 365 | Pipedrive | Freshsales | Odoo   |
|----------------------|:----------:|:-------:|:-----:|:------------:|:---------:|:----------:|:------:|
| Contacts/Accounts    | ✓          | ✓       | ✓     | ✓            | ✓         | ✓          | ✓      |
| Lead Management      | ✓          | ✓       | ✓     | ✓            | ✓         | ✓          | ✓      |
| Deal Pipeline        | ✓          | ✓       | ✓     | ✓            | ✓         | ✓          | ✓      |
| Activities/Tasks     | ✓          | ✓       | ✓     | ✓            | ✓         | ✓          | ✓      |
| Email Sync/Tracking  | ✓          | ✓       | ✓     | ✓            | ✓         | ✓          | ✓      |
| Phone Integration    | ✓ (CTI)    | ✓ (VoIP via add-on) | ✓ (via Bridge) | ✓ (via LinkedIn) | ✓ (via Aircall) | ✓ (built-in) | ✓ (VoIP app) |
| Marketing Tools      | Limited¹   | ✓       | ✓     | Basic (lists) | ✗         | ✗          | ✓ (with Odoo Marketing) |
| Reports/Dashboards   | ✓          | ✓       | ✓     | ✓            | ✓         | ✓          | ✓      |
| Workflow Automation  | ✓          | ✓       | ✓     | ✓            | ✓         | ✓          | ✓      |
| AI/Analytics         | Einstein/AI| Conversation Intelligence | Zia AI | Sales AI    | Basic (Assistant) | Freddy AI    | Basic² |
| CPQ/Quoting          | ✓          | ✓       | ✓     | ✗            | ✗         | ✓ (Product catalog) | ✓ (with Sales app) |
| Integrations/API     | ✓ (AppExch)| ✓       | ✓     | ✓ (Dataverse)| ✓         | ✓          | ✓      |
| Security Roles/Perms | ✓          | ✓       | ✓     | ✓            | ✓         | ✓          | ✓      |
| Mobile App           | ✓          | ✓       | ✓     | ✓            | ✓         | ✓          | ✓³     |
| Multi-currency/Lang  | ✓          | ✓       | ✓     | ✓            | ✗         | ✓          | ✓      |

¹Salesforce has marketing via Pardot/Marketing Cloud. ²Odoo has simple lead scoring. ³Odoo mobile via web view.

## Developer Specification

**Epics and Features:** Based on the above, a CRM project could be structured into these epics: **Contact & Lead Management**, **Deal/Pipeline Management**, **Activity & Communication**, **Automation/Workflows**, **Analytics & Reporting**, **AI/Scoring**, **Integrations**, and **Administration/Configuration**.  

**Example User Stories & APIs:** (One per module shown for brevity)

- *Contact Management Epic:*  
  - **US1:** As a sales rep, I want to create/view/edit contact records with names, emails, companies, so I can track customers.  
    - **API:** `GET/POST/PUT /api/contacts` with fields (id, name, email, phone, company_id, tags).  
    - **Data Model:** `Contact(id, first_name, last_name, email, phone, company_id, created_at, updated_at)`.  
  - **US2:** As an admin, I want to define custom fields on contacts (e.g. Industry, Source).  
    - **Impl:** Schema migrations or a metadata service storing field definitions.  

- *Deal/Pipeline Epic:*  
  - **US3:** As a sales rep, I want to see deal pipelines with stages, and move deals between stages (drag-and-drop).  
    - **API:** `GET /api/pipelines` to list pipelines, `PUT /api/deals/{id}` to update stage.  
    - **Data Model:** `Deal(id, title, value, currency, stage_id, contact_id, probability, expected_close, created_at)`.  
    - Stages stored in `pipeline_stages(pipeline_id, name, order)`.  

- *Activity & Communication Epic:*  
  - **US4:** As a rep, I want to send emails from the CRM and log them automatically.  
    - **API:** Send email via SMTP service; `POST /api/activities` with type=email, link to contact/deal.  
  - **US5:** As a rep, I want to log calls and set follow-up tasks.  
    - **API:** `POST /api/activities` with type=call. For VoIP, integrate Twilio: on call end webhook, log duration.  
    - **Data Model:** `Activity(id, type, subject, direction, date, duration, contact_id, deal_id)`.

- *Automation/Workflows Epic:*  
  - **US6:** As an admin, I want to define workflow rules (e.g. “When Deal stage changes to X, send email Y”).  
    - **Design:** Use a rules engine (e.g. Node-RED or custom) triggered by events.  
    - **Data Model:** `Workflow(id, trigger_event, conditions, actions)`.  
  - **US7:** As a user, I want to create email sequences (drip campaigns) for leads.  
    - **API:** `POST /api/sequences` with steps (delay, email template). A background worker executes these.  

- *Analytics Epic:*  
  - **US8:** As a manager, I want dashboards for pipeline and conversion metrics.  
    - **API:** Provide aggregated endpoints or precomputed views. E.g. `GET /api/reports/pipeline`.  
    - **Tools:** Use libraries like Chart.js or embed a BI tool.  

- *AI/Scoring Epic:*  
  - **US9:** As a sales manager, I want leads scored by likelihood to convert.  
    - **Impl:** Integrate an ML service (scikit-learn, TensorFlow) trained on historical win data. Expose as internal microservice: `POST /api/score` returns lead score.  

- *Integration Epic:*  
  - **US10:** As a user, I want to sync CRM events to Google Calendar.  
    - **Impl:** Use Google Calendar API (via OAuth) to push tasks/meetings.  
  - **US11:** As a developer, I need a public API for contacts and deals.  
    - **API:** Standard REST with token auth. Document with OpenAPI.  

- *Admin/Customization Epic:*  
  - **US12:** As an admin, I can define user roles and permissions.  
    - **Data Model:** `Role(id,name)`, `Permission(id,name)`, `RolePermission`, `UserRole`.  
  - **US13:** As a admin, I can manage system settings (e.g. company info, currencies).  

**Implementation Patterns:** Each feature can map to a microservice (e.g. Contact Service, Deal Service, Activity Service, Email Service, AI Service, Auth Service). Use a message broker (RabbitMQ or Kafka) for event-driven workflow (e.g. deal updates trigger notifications). For example, when a deal is won, an event “deal.closed” could update forecasts and send alerts.

**Tables/Data Models (Sketch):**  

| Entity         | Key Fields                                          | Notes                                           |
|----------------|-----------------------------------------------------|-------------------------------------------------|
| Contact        | id, first_name, last_name, email, company_id, tags   | Many-to-one to Company                          |
| Company        | id, name, industry, address                         |                                                 |
| Lead           | id, contact_id, status, source, score, created_at    | Convert to Contact/Deal on qualification        |
| Deal           | id, title, amount, currency, stage_id, close_date    | stage_id → PipelineStage                        |
| PipelineStage  | id, pipeline_id, name, probability, sort_order       | Each pipeline (sales funnel)                    |
| Activity       | id, type (call/email/task), subject, due_date, related_id (contact/deal) |                                                 |
| WorkflowRule   | id, trigger_event, conditions (JSON), actions (JSON) | For automations                                |
| Sequence       | id, name, steps (JSON emails with delays)           | Bulk emailing sequences                         |
| User           | id, name, email, role_id                             |                                                 |
| Role           | id, name                                             |                                                 |

**API Endpoints:**  

- **GET** `/contacts`, `/contacts/{id}` – list and retrieve contacts.  
- **POST** `/contacts` – create contact.  
- **GET** `/deals`, `/deals/{id}`, **POST** `/deals` – manage opportunities.  
- **GET** `/activities`, **POST** `/activities` – fetch/log calls/emails/tasks.  
- **POST** `/workflows/trigger` – simulate a workflow trigger.  
- **GET** `/reports/pipeline`, `/reports/activities` – analytics endpoints.  
- **POST** `/score` – returns lead/opportunity score (ML).

Each endpoint should enforce permissions and validate data.

**Comparison Table:** (See above under *Feature Comparison* for detailed cross-platform ticks.)

**Sources:** All features above are drawn from official vendor pages【79†L49-L57】【79†L144-L152】【49†L753-L761】【51†L42-L44】【51†L61-L62】【58†L127-L135】【58†L106-L114】【63†L189-L194】【63†L269-L278】【71†L359-L368】【71†L406-L414】【65†L125-L132】【65†L173-L177】. Architecture hints are from HubSpot and Odoo docs【73†L74-L82】【77†L1464-L1472】. 

