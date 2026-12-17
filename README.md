# JobForge CRM — `dev-full-suite` Branch (v5.3)

Engineered by **NTB Development** (part of **NTB Enterprise LLC** alongside **NTB Financial**).

## What's New in v5.3
- **NTB Super-Admin Portal (`src/components/SuperAdminPortalView.jsx`):**
  - Click **Admin** on the left dock rail to sign in (zero hardcoded credentials in GitHub/code; ready for Supabase Auth `role = 'super_admin'`).
  - Create and provision new contractor profiles, assign trade template packs & starter color themes, and toggle **Auto-Sync to Neatbooks**, **Gmail Folder Inbox**, and **Crew Schedule** per tenant.
- **Direct Neatbooks Auto-Sync & Silent Automatic Reversing Entry (`src/services/dataAdapter.js`, `src/App.jsx`):**
  - Removed the manual Neatbooks queue.
  - Moving a job to **`Paid & Closed`** immediately fires `job.closed` to Neatbooks.
  - Pulling a job backward from **`Paid & Closed`** silently fires `job.reversed` with offsetting negative mirror entries in the background (zero popup prompt) so Neatbooks keeps the full audit trail and zeroes out the P&L impact.
