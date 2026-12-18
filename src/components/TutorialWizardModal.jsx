import React, { useState } from 'react';
import {
  X,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  PlusCircle,
  LayoutGrid,
  Compass,
  Calculator,
  Users,
  Mail,
  Calendar,
  HardHat,
  BarChart3,
  Settings,
  Keyboard,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

const STEPS = [
  {
    badge: 'Step 1 of 10 • Welcome',
    title: 'Welcome to JobForge — Click-by-Click Tour',
    subtitle: 'Everything you can click, from capturing a lead to closing a roof',
    description:
      'This walkthrough takes you through every section of JobForge so you know exactly where to click on desktop and mobile. You can replay it anytime from Settings → System & Walkthrough.',
    highlights: [
      'Desktop: Use the left dock rail to jump between every view in one click',
      'Mobile: Use the fixed bottom bar for Pipeline, Inbox, Schedule, Reports, and Settings',
      'Tip: Press Ctrl+Shift+? anytime to view all keyboard shortcuts',
    ],
    icon: Sparkles,
    accent: '#00D2FF',
  },
  {
    badge: 'Step 2 of 10 • Top Header Bar',
    title: 'Search, Focus Pills, Activity Bell & Quick Lead',
    subtitle: 'Click these across the top bar to filter your day',
    description:
      'The top bar stays pinned as you work. Click any focus pill (New Leads, Visits Today, Due Today, Overdue) to filter the board instantly—click it again to show everything.',
    highlights: [
      'Search bar: Filter by customer name, phone, address, claim #, or crew',
      '+ Quick Lead button: Capture a new phone or field inquiry in under 60 seconds',
      'Bell icon (Activity Feed): Click to review recent job updates and stage changes',
      'Download / Reset icons: Export a JSON backup or reset sample data',
    ],
    icon: PlusCircle,
    accent: '#FFA500',
  },
  {
    badge: 'Step 3 of 10 • Pipeline (Board & List Views)',
    title: '4-Phase Pipeline, Stage Pills & Bulk List Actions',
    subtitle: 'Click Pipeline in the left rail',
    description:
      'Active jobs are grouped into 4 wide phases (Leads & Visits, Quoting, Approved & Active, Awaiting Payment) so everything fits on one screen without endless horizontal scrolling.',
    highlights: [
      'Board | List toggle: Switch between draggable cards and a compact table view',
      'Stage Filter Pills: Click any exact stage above the board to focus on it',
      'Card Dropdown: Move any job across all 9 stages in two clicks (no drag required)',
      'Card Checkboxes: Toggle Deposit and Materials right on the card, or select rows in List View to bulk-move stages or export CSV',
    ],
    icon: LayoutGrid,
    accent: '#38BDF8',
  },
  {
    badge: 'Step 4 of 10 • Context Inspector (Right Pane)',
    title: 'Aerial Sketchpad, SMS Updates, Daily Log & Custom Fields',
    subtitle: 'Click any job card to open its Context Inspector',
    description:
      'Clicking a job card opens the right-hand Context Inspector with 4 tabs: Aerial, Emails, Photos, and Notes. Click Open Inspector / Hide Inspector in the toolbar to toggle it anytime.',
    highlights: [
      'Aerial tab: Click Sketch to draw ridge/hip lines and pin hail (H) or wind (W) damage, or click Open Maps for turn-by-turn directions',
      'One-Tap SMS buttons: Launch pre-filled "On My Way", "Quote Ready", or "Material Drop" texts',
      'Custom Fields & Daily Field Log: Track Permit #, HOA, Gate Code, and daily site entries',
      'Bottom buttons: Preview Homeowner Portal Link, View Estimate, Call Customer, and (on Closed jobs) Send Google Review Request SMS',
    ],
    icon: Compass,
    accent: '#00D2FF',
  },
  {
    badge: 'Step 5 of 10 • Estimator, E-Signature & Material PO',
    title: '5 Tabs Inside Every Job Estimate',
    subtitle: 'Click "View Estimate" or "Build Quote" on any job',
    description:
      'The Estimator modal handles pricing, customer proposals, job costing, supplier orders, and payments—keeping all internal costs hidden from the homeowner.',
    highlights: [
      '1. Profit Calculator: Add line items, set deposit/overhead %, and enable Good/Better upgrades',
      '2. Branded Proposal & PDF: Draw signatures on the canvas pad and click Print / Save as PDF',
      '3. Actual Job Costs: Log real supplier, dumpster, or crew receipts to compare Est. vs. Real Profit',
      '4. Material PO: Auto-calculates waste % and copies a ready-to-send supplier order',
      '5. Change Orders & Payments: Add extras, record Cash/Check payments, and send receipts',
    ],
    icon: Calculator,
    accent: '#10B981',
  },
  {
    badge: 'Step 6 of 10 • Customers Directory',
    title: 'Full Client Rollodex & Lifetime Value',
    subtitle: 'Click Customers in the left rail',
    description:
      'Browse every homeowner, commercial client, and builder in one searchable directory. Click any phone number to dial or click any job pill under a customer to jump straight into their project.',
    highlights: [
      'Shows all properties tied to a single customer and total lifetime contract value',
    ],
    icon: Users,
    accent: '#A78BFA',
  },
  {
    badge: 'Step 7 of 10 • Scoped CRM Inbox',
    title: 'Work Email Filtered to Your "JobForge" Folder',
    subtitle: 'Click Inbox in the left rail',
    description:
      'Connect Google Workspace to view and reply only to emails tagged with your dedicated JobForge folder label. Personal and internal emails stay untouched in Gmail.',
    highlights: [
      'New Email button: Compose with Proposal, Adjuster, or Schedule templates',
      'Open Job button: Jump straight from an email thread to the linked job card',
      'Sync Folder button: Pull the latest messages from your JobForge label',
    ],
    icon: Mail,
    accent: '#38BDF8',
  },
  {
    badge: 'Step 8 of 10 • Schedule, Crew View & Reports',
    title: 'Plan Crews, Safety Checks & Pipeline Analytics',
    subtitle: 'Click Schedule, Crew View, or Reports in the left rail',
    description:
      'Use Schedule to assign crews across a 7-Day Board or flip to the 14-Day Crew Matrix to catch double-bookings. Open Crew View for a price-free field screen with OSHA-friendly safety sign-offs.',
    highlights: [
      'Schedule: Filter by crew, jump weeks, reschedule dates, or check 14-Day Matrix',
      'Crew View: Maps, specs, photo uploads, and timestamped Pre-Start Safety Checklist',
      'Reports: Open Pipeline Value, Closed Revenue, Real Net Profit, Win Rate, Lead Source ROI, and stale-lead SMS nudges',
    ],
    icon: HardHat,
    accent: '#F59E0B',
  },
  {
    badge: 'Step 9 of 10 • Settings & Appearance',
    title: 'Brand Theme, Pricebook, Templates & Custom Fields',
    subtitle: 'Click Settings in the left rail',
    description:
      'Settings is a full dedicated page with 5 sidebar tabs for tailoring JobForge to your business.',
    highlights: [
      'Brand & Theme: Switch Light / Dark / System mode, upload your logo to auto-extract colors, set Min Margin %, Google Review link, and Custom Field labels',
      'Proposal Templates: Edit default scope, exclusions, and warranty terms',
      'Pricebook Catalog: Save reusable quote line items with default costs and prices',
      'Google Workspace Inbox & System: Configure OAuth Client ID, replay this tour, export JSON, or reset demo data',
    ],
    icon: Settings,
    accent: '#00D2FF',
  },
  {
    badge: 'Step 10 of 10 • Keyboard Shortcuts',
    title: 'Move Faster With Built-In Shortcuts',
    subtitle: 'Press Ctrl+Shift+? anytime to reopen the shortcuts sheet',
    description:
      'JobForge includes power-user keyboard shortcuts so you can navigate, capture leads, and undo/redo changes without lifting your hands off the keyboard.',
    highlights: [
      'Ctrl+K (Cmd+K): Open Command Palette quick-jump search',
      'Ctrl+Z (Cmd+Z): Undo last change (also pops up in the bottom-left for 3 seconds)',
      'Ctrl+Y (Cmd+Shift+Z): Redo last undone change',
      'N: Open New Quick Lead • /: Focus Search • Esc: Close modals/inspector',
      'Ctrl+Shift+?: Open the full Keyboard Shortcuts guide anytime',
    ],
    icon: Keyboard,
    accent: '#34D399',
  },
];

export default function TutorialWizardModal({ isOpen, onClose, onOpenBrandStudio }) {
  const [stepIndex, setStepIndex] = useState(0);
  if (!isOpen) return null;

  const step = STEPS[stepIndex];
  const Icon = step.icon;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;

  const handleFinish = () => {
    setStepIndex(0);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-[#0B1220] text-slate-100 rounded-3xl shadow-2xl border border-white/15 w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="h-1.5 w-full bg-slate-800 shrink-0">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${((stepIndex + 1) / STEPS.length) * 100}%`,
              backgroundColor: step.accent,
            }}
          />
        </div>

        <div className="px-6 py-4 bg-[#0F172A] border-b border-white/10 flex items-center justify-between shrink-0">
          <span
            className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full border"
            style={{
              color: step.accent,
              borderColor: `${step.accent}45`,
              backgroundColor: `${step.accent}15`,
            }}
          >
            {step.badge}
          </span>
          <button
            onClick={handleFinish}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition"
            title="Skip Walkthrough"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-5 overflow-y-auto flex-1">
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: `${step.accent}18`,
                borderColor: `${step.accent}40`,
                color: step.accent,
              }}
            >
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-2xl font-black text-white tracking-tight leading-snug">
                {step.title}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-slate-400 mt-1">
                {step.subtitle}
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-[#111A2E] p-4 rounded-2xl border border-white/10">
            {step.description}
          </p>

          <div className="space-y-2">
            {step.highlights.map((item, i) => (
              <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
                <CheckCircle2
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: step.accent }}
                />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2 pt-2">
            {STEPS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setStepIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === stepIndex ? 'w-7' : 'w-2 bg-slate-700 hover:bg-slate-500'
                }`}
                style={idx === stepIndex ? { backgroundColor: step.accent } : {}}
                aria-label={`Go to step ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        <div className="px-6 py-4 bg-[#0F172A] border-t border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            {!isFirst ? (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-slate-200 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition"
              >
                Skip Tour
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isLast && onOpenBrandStudio && (
              <button
                type="button"
                onClick={() => {
                  handleFinish();
                  onOpenBrandStudio();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-extrabold text-white transition"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#00D2FF]" />
                <span>Open Settings Now</span>
              </button>
            )}

            {!isLast ? (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.min(STEPS.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold text-slate-950 shadow-md hover:brightness-110 transition"
                style={{ backgroundColor: step.accent }}
              >
                <span>Next Tip</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold text-slate-950 shadow-md hover:brightness-110 transition"
                style={{ backgroundColor: step.accent }}
              >
                <span>Launch Workspace</span>
                <CheckCircle2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
