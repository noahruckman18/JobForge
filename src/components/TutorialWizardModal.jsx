/**
 * ============================================================================
 *  JobForge CRM — Proprietary Software
 *  Copyright (c) 2026 NTB Development / NTB Enterprise LLC. All Rights Reserved.
 *
 *  This source code, architecture, UI design, and workflow logic are the
 *  exclusive intellectual property of NTB Development (NTB Enterprise LLC).
 *  Unauthorized copying, redistribution, resale, or modification—in whole or
 *  in part—is strictly prohibited without prior written permission.
 * ============================================================================
 */
import React, { useEffect, useState } from 'react';
import { FEATURES } from '../config/features';
import { X, ArrowRight, ArrowLeft, FastForward, Sparkles } from 'lucide-react';

export const TOUR_MODULES = [
  { id: 'overview', label: 'Overview' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'inspector', label: 'Inspector' },
  { id: 'estimator', label: 'Estimator' },
  { id: 'workspace', label: 'Views' },
  { id: 'settings', label: 'Settings' },
  { id: 'shortcuts', label: 'Shortcuts' },
];

export const TOUR_STEPS = [
  // Module: Overview
  {
    module: 'overview',
    target: 'header-bar',
    mobileTarget: 'header-bar',
    title: 'Welcome to JobForge — Live Interactive Tour',
    body: 'This spotlight walkthrough highlights each section and automatically opens the live views as you click Next. Click "Skip Section" anytime if you already know a module.',
    action: { page: 'workspace', boardView: 'pipeline', inspector: false, estimator: false },
  },
  {
    module: 'overview',
    target: 'focus-pills',
    mobileTarget: 'header-bar',
    title: 'Top Bar Focus Pills',
    body: 'Click New Leads, Visits Today, Due Today, or Overdue to filter your board immediately. Click the active pill again to clear the filter.',
    action: { page: 'workspace', boardView: 'pipeline', inspector: false, estimator: false },
  },
  {
    module: 'overview',
    target: 'quick-lead-btn',
    mobileTarget: 'header-bar',
    title: 'Quick Lead Capture & Activity Bell',
    body: 'Capture a phone or field inquiry in under 60 seconds with + Quick Lead. The Bell icon next to it logs recent updates and stage changes.',
    action: { page: 'workspace', boardView: 'pipeline', inspector: false, estimator: false },
  },

  // Module: Pipeline
  {
    module: 'pipeline',
    target: 'pipeline-board',
    mobileTarget: 'pipeline-board',
    title: '4-Phase Pipeline Board',
    body: 'Jobs are grouped into 4 wide phases (Leads & Visits, Quoting, Approved & Active, Awaiting Payment) so everything fits cleanly without endless horizontal scrolling.',
    action: { page: 'workspace', boardView: 'pipeline', inspector: false, estimator: false },
  },
  {
    module: 'pipeline',
    target: 'view-toggle',
    mobileTarget: 'view-toggle',
    title: 'Board | List View Toggle',
    body: 'Flip between draggable phase cards and a full-width List View table where you can check multiple rows to bulk-move stages or export CSV.',
    action: { page: 'workspace', boardView: 'pipeline', inspector: false, estimator: false },
  },
  {
    module: 'pipeline',
    target: 'stage-pills',
    mobileTarget: 'stage-pills',
    title: 'Exact Stage Filter Pills',
    body: 'Click any pill above the board to focus on one exact stage—and use the inline dropdown on every card to move jobs in two clicks.',
    action: { page: 'workspace', boardView: 'pipeline', inspector: false, estimator: false },
  },

  // Module: Inspector
  {
    module: 'inspector',
    target: 'context-inspector',
    mobileTarget: 'context-inspector',
    title: 'Live Context Inspector & Insurance Tracker',
    body: 'Clicking any job card opens 4 tabs (Aerial, Emails, Photos, Notes) with one-tap SMS updates, Custom Fields (Permit #, HOA, Gate Code), Daily Field Log, and Insurance RCV/ACV/Deductible/Depreciation & Supplement tracking.',
    action: { page: 'workspace', boardView: 'pipeline', inspector: true, estimator: false },
  },
  {
    module: 'inspector',
    target: 'sketch-btn',
    mobileTarget: 'context-inspector',
    title: 'Interactive Roof Sketchpad',
    body: 'Tap Sketch on the aerial photo to draw ridge/hip lines, pin hail (H) or wind (W) damage markers, add labels, and save directly into the job’s Photos tab.',
    action: { page: 'workspace', boardView: 'pipeline', inspector: true, estimator: false },
  },

  // Module: Estimator (Actually opens live Estimator & cycles through all 5 tabs!)
  {
    module: 'estimator',
    target: 'estimator-tabs',
    mobileTarget: 'estimator-modal',
    title: 'Estimator 1/5: Profit Calculator',
    body: 'Price jobs by Square, Linear Foot, or Flat Rate with internal material, sub-labor, and overhead costs hidden from the homeowner.',
    action: { page: 'workspace', boardView: 'pipeline', inspector: true, estimator: true, estimatorTab: 'calculator' },
  },
  {
    module: 'estimator',
    target: 'estimator-tabs',
    mobileTarget: 'estimator-modal',
    title: 'Estimator 2/5: Branded Proposal & E-Sign',
    body: 'Preview the customer-facing proposal, let homeowners draw their signature on the canvas pad, and print or save directly as a PDF.',
    action: { page: 'workspace', boardView: 'pipeline', inspector: true, estimator: true, estimatorTab: 'proposal' },
  },
  {
    module: 'estimator',
    target: 'estimator-tabs',
    mobileTarget: 'estimator-modal',
    title: 'Estimator 3/5: Actual Job Costs',
    body: 'Log real supplier invoices, dumpster fees, and crew payouts to compare Estimated vs. Real Net Profit automatically.',
    action: { page: 'workspace', boardView: 'pipeline', inspector: true, estimator: true, estimatorTab: 'costing' },
  },
  {
    module: 'estimator',
    target: 'estimator-tabs',
    mobileTarget: 'estimator-modal',
    title: 'Estimator 4/5: Material PO & Supplier Tracking (Phase 2A)',
    body: 'Auto-calculates Order Qty (Base Qty + Waste %) and tracks supplier POs, confirmations, delivery dates, receipts, and returns for Home Depot, Menards, Reese, ABC Supply, or local suppliers.',
    action: { page: 'workspace', boardView: 'pipeline', inspector: true, estimator: true, estimatorTab: 'po' },
  },
  {
    module: 'estimator',
    target: 'estimator-tabs',
    mobileTarget: 'estimator-modal',
    title: 'Estimator 5/5: Change Orders & Payments',
    body: 'Add approved extras, log Cash/Check payments, view remaining balance, and send receipts. Marking a job Paid & Closed handles accounting silently in the background.',
    action: { page: 'workspace', boardView: 'pipeline', inspector: true, estimator: true, estimatorTab: 'invoice' },
  },

  // Module: Views (Customers, Inbox, Schedule, Crew View, Reports)
  {
    module: 'workspace',
    target: 'nav-customers',
    mobileTarget: 'mobile-bottom-nav',
    title: 'Customer Directory',
    body: 'Browse every homeowner, commercial client, and builder with all associated properties, job history pills, and lifetime contract value.',
    action: { page: 'workspace', boardView: 'customers', inspector: false, estimator: false },
  },
  {
    module: 'workspace',
    target: 'nav-inbox',
    mobileTarget: 'mobile-nav-inbox',
    title: 'Label-Scoped CRM Inbox',
    body: 'Connect Google Workspace to sync only emails tagged in your dedicated JobForge folder—keeping personal and payroll emails strictly private.',
    action: { page: 'workspace', boardView: 'inbox', inspector: false, estimator: false },
  },
  {
    module: 'workspace',
    target: 'nav-schedule',
    mobileTarget: 'mobile-nav-schedule',
    title: 'Crew Schedule & 14-Day Matrix',
    body: 'Manage jobs across the 7-Day Board or toggle to the 14-Day Crew Matrix to spot open or double-booked crews instantly.',
    action: { page: 'workspace', boardView: 'schedule', inspector: false, estimator: false },
  },
  {
    module: 'workspace',
    target: 'nav-analytics',
    mobileTarget: 'mobile-nav-analytics',
    title: 'Reports, Aging & Follow-Up Nudges',
    body: 'Track Open Pipeline Value, Closed Revenue, Real Net Profit, Win Rate, Receivables Aging (0–15, 16–30, 30+ days overdue), Lead Source ROI, and stale-lead SMS nudges.',
    action: { page: 'workspace', boardView: 'analytics', inspector: false, estimator: false },
  },
  {
    module: 'workspace',
    target: 'nav-subcontractors',
    mobileTarget: 'mobile-bottom-nav',
    title: 'Subcontractors & Compliance (Phase 2B)',
    body: 'Manage crews with agreed rates, W-9 checkboxes, GL & Workers’ Comp expiration alerts, Paid vs. Owed balances, and one-tap SMS Work Orders & Weather-Delay notices.',
    action: { page: 'workspace', boardView: 'subcontractors', inspector: false, estimator: false },
  },
  {
    module: 'workspace',
    target: 'nav-automations',
    mobileTarget: 'mobile-bottom-nav',
    title: 'Web Lead Sync, Reminders & CSV Import (Phase 2C)',
    body: 'Copy the Website Form Auto-Import Webhook URL, bulk-import historical jobs from CSV spreadsheets, and send Unsigned Quote or Upcoming Visit SMS reminders.',
    action: { page: 'workspace', boardView: 'automations', inspector: false, estimator: false },
  },

  // Module: Settings (Actually opens full-page Settings & cycles through all 5 tabs!)
  {
    module: 'settings',
    target: 'settings-nav',
    mobileTarget: 'settings-panel',
    title: 'Settings 1/5: Brand, Theme & Appearance',
    body: 'Switch between Light, Dark, and System modes, upload a logo to auto-extract colors, set your Min Margin %, Google Review link, and Custom Field labels.',
    action: { page: 'settings', settingsTab: 'brand', estimator: false, inspector: false },
  },
  {
    module: 'settings',
    target: 'settings-panel',
    mobileTarget: 'settings-panel',
    title: 'Settings 2/5: Proposal Templates',
    body: 'Edit default scope wording, exclusions, and warranty terms used across all customer proposals.',
    action: { page: 'settings', settingsTab: 'templates', estimator: false, inspector: false },
  },
  {
    module: 'settings',
    target: 'settings-panel',
    mobileTarget: 'settings-panel',
    title: 'Settings 3/5: Pricebook Catalog',
    body: 'Save reusable roofing and exterior line items with default costs and selling prices for fast quoting.',
    action: { page: 'settings', settingsTab: 'pricebook', estimator: false, inspector: false },
  },
  {
    module: 'settings',
    target: 'settings-panel',
    mobileTarget: 'settings-panel',
    title: 'Settings 4/5: Google Workspace Inbox',
    body: 'Enter your public OAuth Client ID and folder label (default: JobForge) for Testing or Live Production mode.',
    action: { page: 'settings', settingsTab: 'gmail', estimator: false, inspector: false },
  },
  {
    module: 'settings',
    target: 'settings-panel',
    mobileTarget: 'settings-panel',
    title: 'Settings 5/5: System & Walkthrough',
    body: 'Replay this full spotlight tour anytime, export a local JSON backup, or reset sample demo data.',
    action: { page: 'settings', settingsTab: 'system', estimator: false, inspector: false },
  },

  // Module: Shortcuts
  {
    module: 'shortcuts',
    target: null,
    mobileTarget: null,
    title: 'Keyboard Shortcuts (Press Ctrl+Shift+?)',
    body: 'Browser-safe shortcuts: Alt+T (Start Tour) • Ctrl+K (Command Palette) • Ctrl+Z / Ctrl+Y (Undo/Redo) • N (Quick Lead) • / (Search) • ? Button (Page Guide) • Esc (Close panels) • Ctrl+Shift+? (Shortcuts Sheet).',
    action: { page: 'workspace', boardView: 'pipeline', inspector: false, estimator: false },
  },
];

export default function TutorialWizardModal({
  isOpen,
  onClose,
  onApplyStepAction,
  stepIndex: controlledStepIndex,
  setStepIndex: controlledSetStepIndex,
}) {
  const [internalStepIndex, setInternalStepIndex] = useState(0);
  const stepIndex = controlledStepIndex !== undefined ? controlledStepIndex : internalStepIndex;
  const setStepIndex = controlledSetStepIndex || setInternalStepIndex;
  const [rect, setRect] = useState(null);

  const ACTIVE_STEPS = TOUR_STEPS.filter((s) => {
    if (s.target === 'sketch-btn' && !FEATURES.addon_fieldStormPro) return false;
    if (s.target === 'nav-inbox' && !FEATURES.addon_officeEmail) return false;
    if (s.target === 'nav-schedule' && !FEATURES.phase2B_subsAndMatrix) return false;
    if (s.target === 'nav-subcontractors' && !FEATURES.phase2B_subsAndMatrix) return false;
    if (s.target === 'nav-automations' && !FEATURES.phase2C_webSyncAndCsv) return false;
    if (s.target === 'nav-analytics' && !FEATURES.addon_executiveInsights) return false;
    if (s.action?.estimatorTab === 'po' && !FEATURES.phase2A_materialPO) return false;
    if (s.action?.settingsTab === 'pricebook' && !FEATURES.addon_officeEmail) return false;
    if (s.action?.settingsTab === 'gmail' && !FEATURES.addon_officeEmail) return false;
    return true;
  });
  const step = ACTIVE_STEPS[stepIndex] || ACTIVE_STEPS[0];

  useEffect(() => {
    if (!isOpen) return;
    if (onApplyStepAction && step.action) {
      onApplyStepAction(step.action);
    }

    const measure = () => {
      const isMobile = window.innerWidth < 768;
      const key = isMobile ? step.mobileTarget : step.target;
      if (!key) {
        setRect(null);
        return;
      }
      const el = document.querySelector(`[data-tour="${key}"]`);
      if (!el) {
        setRect(null);
        return;
      }
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      const r = el.getBoundingClientRect();
      setRect({
        top: Math.max(4, r.top - 4),
        left: Math.max(4, r.left - 4),
        width: Math.min(window.innerWidth - 8, r.width + 8),
        height: Math.min(window.innerHeight - 8, r.height + 8),
      });
    };

    const t1 = setTimeout(measure, 120);
    const t2 = setTimeout(measure, 320);
    window.addEventListener('resize', measure);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', measure);
    };
  }, [isOpen, stepIndex]);

  if (!isOpen) return null;

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === ACTIVE_STEPS.length - 1;
  const modLabel = TOUR_MODULES.find((m) => m.id === step.module)?.label || step.module;

  const handleFinish = () => {
    setStepIndex(0);
    if (onApplyStepAction) {
      onApplyStepAction({
        page: 'workspace',
        boardView: 'pipeline',
        inspector: false,
        estimator: false,
      });
    }
    onClose();
  };

  const handleSkipModule = () => {
    const curMod = step.module;
    const nextIdx = ACTIVE_STEPS.findIndex((s, i) => i > stepIndex && s.module !== curMod);
    if (nextIdx === -1) {
      handleFinish();
    } else {
      setStepIndex(nextIdx);
    }
  };

  // Position tooltip smartly so it stays on-screen on both desktop & mobile
  const tooltipStyle = (() => {
    if (!rect || window.innerWidth < 768) {
      return {
        position: 'fixed',
        bottom: '16px',
        left: '12px',
        right: '12px',
        maxWidth: '460px',
        margin: '0 auto',
      };
    }
    const spaceBelow = window.innerHeight - (rect.top + rect.height);
    const cardLeft = Math.min(
      Math.max(16, rect.left),
      window.innerWidth - 400
    );
    if (spaceBelow > 230) {
      return {
        position: 'fixed',
        top: `${rect.top + rect.height + 12}px`,
        left: `${cardLeft}px`,
        width: '380px',
      };
    }
    if (rect.top > 230) {
      return {
        position: 'fixed',
        bottom: `${window.innerHeight - rect.top + 12}px`,
        left: `${cardLeft}px`,
        width: '380px',
      };
    }
    return {
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      width: '380px',
    };
  })();

  return (
    <div className="fixed inset-0 z-[70] pointer-events-auto">
      {/* Subtle click-blocking backdrop */}
      {!rect && <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px]" />}

      {/* Glowing Spotlight Ring around the live UI element */}
      {rect && (
        <div
          className="fixed rounded-2xl border-2 border-[#00D2FF] pointer-events-none transition-all duration-300"
          style={{
            top: `${rect.top}px`,
            left: `${rect.left}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
            boxShadow: '0 0 0 9999px rgba(2, 6, 23, 0.72), 0 0 28px rgba(0, 210, 255, 0.55)',
          }}
        />
      )}

      {/* Anchored Spotlight Tooltip Card */}
      <div
        style={tooltipStyle}
        className="z-[75] rounded-2xl bg-[#0B1220] text-slate-100 border border-[#00D2FF]/50 shadow-2xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#00D2FF]" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#00D2FF]">
              {modLabel} • Step {stepIndex + 1} / {ACTIVE_STEPS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={handleFinish}
            className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
            title="Exit Tour"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div>
          <h3 className="text-sm sm:text-base font-black text-white leading-snug">
            {step.title}
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed mt-1.5">{step.body}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
          <div className="flex items-center gap-1.5">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] font-bold text-slate-200"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Back</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleSkipModule}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-amber-300"
              title={`Skip remaining steps in ${modLabel}`}
            >
              <FastForward className="w-3 h-3" />
              <span>Skip Section</span>
            </button>
            <button
              type="button"
              onClick={handleFinish}
              className="px-2 py-1.5 rounded-lg text-[11px] font-bold text-slate-400 hover:text-white"
            >
              Skip Tour
            </button>
          </div>

          <button
            type="button"
            onClick={() => (isLast ? handleFinish() : setStepIndex((i) => i + 1))}
            className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-[#00D2FF] hover:brightness-110 text-slate-950 text-xs font-extrabold"
          >
            <span>{isLast ? 'Finish Tour' : 'Next'}</span>
            {!isLast && <ArrowRight className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
