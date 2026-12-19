# JobForge CRM — `dev-full-suite` Branch (v6.1)

Copyright (c) 2026 **NTB Development / NTB Enterprise LLC**. All Rights Reserved.
Unauthorized copying, redistribution, resale, or modification of this source code is strictly prohibited without prior written permission.

## What's New in v6.1
- **Page-Specific `?` Help Guide (`PageHelpModal.jsx`):** Click the `?` button in the top header on any page for a focused explanation of that screen and its controls.
- **`Ctrl+Shift+T` Walkthrough Shortcut:** Start the full live spotlight walkthrough anytime from anywhere in the app (also listed in `Ctrl+Shift+?`).
- **Walkthrough Fixes:** Lifted `tourStepIndex` into `App.jsx` so Step 18 transitions smoothly into Settings without resetting, and added a **Skip Tour** button alongside **Skip Section**.
- **ErrorBoundary & IndexedDB Media Store (`ErrorBoundary.jsx`, `src/utils/mediaStore.js`):** Recovery screen for unexpected render errors and an IndexedDB helper for large photos/sketches/signatures.
- **Insurance Supplement & Depreciation Tracker (`ContextInspectorPane.jsx`):** Structured fields for RCV, ACV, Deductible, Recoverable Depreciation, and Supplement Status.
- **Receivables Aging Breakdown (`AnalyticsDashboardView.jsx`):** Unpaid `Work Complete / Awaiting Payment` balances grouped into **0–15**, **16–30**, and **30+ days overdue**.
- **English / Spanish Toggle (`CrewFieldView.jsx`):** One-click EN/ES toggle for field crew labels and safety checklists.
- **NTB Development / NTB Enterprise LLC Watermark:** Proprietary copyright header added across all source files and `index.html`.
