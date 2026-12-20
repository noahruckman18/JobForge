/**
 * ============================================================================
 *  JobForge CRM — Branch-Level Feature Flags
 *  Flip any flag from false -> true to unlock that phase or add-on pack
 *  without deleting or moving any files.
 * ============================================================================
 */
export const FEATURES = {
  // Phase 2 Expansion Modules
  phase2A_materialPO: false,       // Material PO & Supplier Tracking
  phase2B_subsAndMatrix: false,    // Subcontractors, Compliance & 14-Day Matrix
  phase2C_webSyncAndCsv: false,    // Web Lead Sync, Reminders & CSV Import

  // Optional Add-On Packs
  addon_fieldStormPro: false,      // Roof Sketchpad, Insurance Supplement Tracker, Crew View (EN|ES + OSHA)
  addon_officeEmail: false,        // Label-Scoped CRM Inbox (Gmail), Pricebook, Google Review SMS
  addon_executiveInsights: false,  // Reports, Receivables Aging, Bulk List Actions & Ctrl+K
};
