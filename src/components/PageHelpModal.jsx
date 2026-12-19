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
import React from 'react';
import { X, HelpCircle, PlayCircle, CheckCircle2 } from 'lucide-react';

const PAGE_GUIDES = {
  pipeline: {
    title: '4-Phase Pipeline & List View',
    summary: 'Manage every active job from first inquiry through final payment without endless horizontal scrolling.',
    items: [
      'Board | List toggle: Switch between draggable phase cards and a compact bulk-action table.',
      'Stage Filter Pills: Click any stage pill above the board to isolate jobs in that exact stage.',
      'Inline Card Dropdown: Move any job across all 9 stages in two clicks (or drag-and-drop).',
      'Bulk Actions (List View): Select checkboxes to bulk-move stages or export selected rows to CSV.',
      'Click any card to open its Context Inspector on the right.',
    ],
  },
  customers: {
    title: 'Customer Directory & Lifetime Value',
    summary: 'A searchable rollodex of every homeowner, commercial client, and builder.',
    items: [
      'Search by customer name, phone number, or email address.',
      'View all properties tied to a single customer and total lifetime contract value.',
      'Click any phone number to call directly, or click a job pill to open that project.',
    ],
  },
  inbox: {
    title: 'Scoped CRM Inbox (JobForge Folder)',
    summary: 'Keep work emails organized inside your CRM while personal and payroll emails stay private.',
    items: [
      'Only emails tagged with your dedicated "JobForge" Gmail folder label appear here.',
      'Use New Email with built-in Proposal, Adjuster, or Schedule templates.',
      'Click Open Job inside any thread to jump straight to the linked job card.',
    ],
  },
  schedule: {
    title: 'Crew Schedule & 14-Day Matrix',
    summary: 'Plan field production and prevent crew double-bookings.',
    items: [
      '7-Day Board: Filter by crew, jump weeks, reassign crews, or reschedule dates inline.',
      '14-Day Crew Matrix: Flip the toggle to spot Open (green), Booked (amber), or Double-Booked (red) days.',
    ],
  },
  analytics: {
    title: 'Reports, Aging & Follow-Up Radar',
    summary: 'Track revenue, real job profitability, unpaid balances, and leads that need follow-up.',
    items: [
      'KPI Row: Open Pipeline Value, Closed Revenue, Real Net Profit, and Win Rate.',
      'Receivables Aging: Unpaid balances grouped into 0–15, 16–30, and 30+ days overdue.',
      'Lead Source ROI: See which marketing channels drive the most contract value.',
      'Follow-Up Nudges: One-tap SMS reminders for stale leads and quotes due today.',
    ],
  },
  insurance: {
    title: 'Insurance Claims Pipeline',
    summary: 'Focused view for storm, hail, and wind jobs involving an insurance carrier.',
    items: [
      'Track Claim #, Adjuster contact info, RCV, ACV, Deductible, Recoverable Depreciation, and Supplement Status inside each job’s Notes tab.',
      'Use the Aerial Sketchpad to pin hail (H) and wind (W) damage before sending documentation.',
    ],
  },
  closed: {
    title: 'Closed & Paid Jobs',
    summary: 'Completed jobs that have been paid in full.',
    items: [
      'Open any closed job to access the one-tap Google Review Request SMS button.',
      'Moving a job back out of Paid & Closed automatically records a reversing entry in the background.',
    ],
  },
  hold_lost: {
    title: 'Hold / Lost Jobs',
    summary: 'Paused or declined estimates kept separate from your active pipeline.',
    items: [
      'Restore any job back to an active stage using its inline stage dropdown.',
    ],
  },
  settings: {
    title: 'Workspace Settings',
    summary: 'Customize JobForge for your company, branding, and quoting workflow.',
    items: [
      'Brand & Theme: Switch Light / Dark / System mode, upload your logo, set Min Margin %, Google Review link, and Custom Field labels.',
      'Proposal Templates: Edit default scope wording, exclusions, and warranty terms.',
      'Pricebook Catalog: Save reusable quote line items for one-click estimating.',
      'Google Workspace & System: Configure OAuth, replay the full tour, export JSON backups, or reset demo data.',
    ],
  },
  crew_view: {
    title: 'Crew Field View',
    summary: 'Clean, price-free screen built for field crews and subcontractors.',
    items: [
      'Pricing, margins, and billing are completely hidden.',
      'Toggle English / Spanish labels directly in the header.',
      'Complete the OSHA-friendly Pre-Start Safety Checklist and upload phase photos.',
    ],
  },
};

export default function PageHelpModal({ isOpen, onClose, pageKey, onStartFullTour }) {
  if (!isOpen) return null;
  const guide = PAGE_GUIDES[pageKey] || PAGE_GUIDES.pipeline;

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-theme-surface border border-[#00D2FF]/40 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-theme-bg border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-theme-card border border-[#00D2FF]/40 flex items-center justify-center text-[#00D2FF]">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#00D2FF]">
                Page Guide
              </span>
              <h2 className="font-extrabold text-sm sm:text-base text-white">
                {guide.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
            aria-label="Close page guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-theme-card p-3.5 rounded-xl border border-white/10">
            {guide.summary}
          </p>

          <div className="space-y-2">
            {guide.items.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-[#00D2FF] shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="px-5 py-3.5 bg-theme-bg border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              if (onStartFullTour) onStartFullTour();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-[#00D2FF]"
          >
            <PlayCircle className="w-3.5 h-3.5" />
            <span>Start Full Tour (Ctrl+Shift+T)</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
