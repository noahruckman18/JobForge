# JobForge CRM — `dev-full-suite` Branch (v5.2)

Engineered by **NTB Development** (part of **NTB Enterprise LLC** alongside **NTB Financial**).

## What's New in v5.2
- **Label-Scoped Google Workspace CRM Inbox (`src/components/CrmInboxView.jsx`, `src/services/gmailService.js`):**
  - Automatically creates and watches only a dedicated **`JobForge`** folder label inside the contractor's Gmail/Google Workspace account—leaving all personal and internal emails untouched.
  - Supports **Testing Mode** (up to 100 contractor Google accounts at $0) and is architected to switch seamlessly to **Live Production Mode** without code changes.
  - Zero client secrets exposed in the frontend; multi-tenant `tenant_email_connections` and `job_email_messages` tables included with Row-Level Security in `supabase/schema.sql`.
- **Job-Level Email Threads (`ContextInspectorPane.jsx`):** Read and reply to homeowner and insurance adjuster emails directly inside each job card.
