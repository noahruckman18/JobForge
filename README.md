# JobForge CRM — Feature-Flagged Multi-Branch Edition (v7.3)

Copyright (c) 2026 **NTB Development / NTB Enterprise LLC**. All Rights Reserved.

## Branch & Feature-Flag Workflow (Zero File Deletions)
All code lives cleanly in this repository. Control which Phase or Add-On Pack is active on any branch by flipping booleans inside **`src/config/features.js`**:

```js
export const FEATURES = {
  phase2A_materialPO: false,       // Material PO & Supplier Tracking
  phase2B_subsAndMatrix: false,    // Subcontractors, Compliance & 14-Day Matrix
  phase2C_webSyncAndCsv: false,    // Web Lead Sync, Reminders & CSV Import
  addon_fieldStormPro: false,      // Roof Sketchpad, Insurance Supplement Tracker, Crew View
  addon_officeEmail: false,        // Label-Scoped CRM Inbox (Gmail), Pricebook, Google Review SMS
  addon_executiveInsights: false,  // Reports, Receivables Aging, Bulk List Actions & Ctrl+K
};
```

- **Settings** stays permanently on the left navigation bar (`LeftDockRail.jsx`).
- **Tailored Walkthrough (`Alt+T`):** `TutorialWizardModal.jsx` automatically skips steps for disabled features so the tour always matches the active branch.
- **Deploy from any branch:** `.github/workflows/deploy.yml` supports both `push` (for `main`, `phase-1`, `phase-2`, and `addon-*`) and manual `workflow_dispatch` from the GitHub Actions tab.
