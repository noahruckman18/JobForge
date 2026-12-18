import React, { useState } from 'react';
import {
  X,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Zap,
  Compass,
  Calculator,
  Calendar,
  Mail,
  HardHat,
  BarChart3,
  Settings,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

const STEPS = [
  {
    badge: 'Step 1 of 8 • Welcome',
    title: 'Welcome to JobForge v5.8 — Complete Contractor CRM',
    subtitle: 'Engineered by NTB Development • Built for Field & Office Speed',
    description:
      'JobForge brings leads, roof sketching, quoting, customer portals, crew safety checklists, email, analytics, and automated Neatbooks syncing into one fast workspace.',
    highlights: [
      'Press Ctrl+K (Cmd+K) anywhere for the Command Palette quick-jump search',
      'Press Ctrl+Z to Undo (with a 3s bottom-left toast) and Ctrl+Y to Redo',
      'Press N for a New Quick Lead, / to focus Search, and Esc to close panels',
    ],
    icon: Sparkles,
    accent: '#00D2FF',
  },
  {
    badge: 'Step 2 of 8 • 4-Phase Pipeline & Bulk List View',
    title: '4-Phase Board, Stage Filter Pills & Bulk Actions',
    subtitle: 'No more endless horizontal scrolling across 8 columns',
    description:
      'Active jobs are grouped into 4 wide phases (Leads & Visits, Quoting, Approved & Active, Awaiting Payment). Switch to List View anytime to select multiple jobs for bulk stage moves or CSV export.',
    highlights: [
      'Inline stage dropdown on every card moves jobs across all 9 stages in 2 clicks',
      'Click any stage pill above the board to focus on one exact stage',
    ],
    icon: Zap,
    accent: '#FFA500',
  },
  {
    badge: 'Step 3 of 8 • Aerial Sketchpad & Daily Field Log',
    title: 'Sketch Roofs, Log Site Diaries & Request Google Reviews',
    subtitle: 'Everything inside the right-hand Context Inspector',
    description:
      'Click Sketch on any job aerial to draw ridge/hip lines, pin hail (H) or wind (W) damage, and save straight to Photos. Track Custom Fields (Permit #, HOA, Gate Code) and keep a chronological Daily Field Log separate from sales notes.',
    highlights: [
      'One-tap customer SMS templates ("On my way", "Quote ready", "Material drop")',
      'Closed jobs unlock a one-tap Google Review Request SMS button',
    ],
    icon: Compass,
    accent: '#38BDF8',
  },
  {
    badge: 'Step 4 of 8 • Profit Calculator, E-Sign, Material PO & Pricebook',
    title: 'Quote Fast, Protect Margins & Send Clean Material POs',
    subtitle: 'Drawn canvas e-signatures + Homeowner Customer Portal',
    description:
      'Use your reusable Pricebook Catalog from Settings to build quotes with internal material, sub-labor, and overhead costs hidden from the customer. Preview the Homeowner Portal link with package options and a drawn finger/mouse signature pad.',
    highlights: [
      'Tab 4 (Material PO) auto-calculates waste % for ABC Supply / Beacon orders',
      'Log actual receipts to compare Estimated vs. Real Net Profit',
    ],
    icon: Calculator,
    accent: '#10B981',
  },
  {
    badge: 'Step 5 of 8 • Crew Field View & OSHA Safety Checklists',
    title: 'Keep Crews Focused & Document Pre-Start Safety',
    subtitle: 'Dedicated Crew View + 14-Day Crew Availability Matrix',
    description:
      'Open Crew View from the left dock to give subcontractors a clean screen with zero pricing or profit figures—just navigation, specs, photo uploads, and a timestamped OSHA-friendly Pre-Start Safety Checklist.',
    highlights: [
      'Use the 14-Day Crew Matrix in Schedule to spot double-booked crews instantly',
    ],
    icon: HardHat,
    accent: '#F59E0B',
  },
  {
    badge: 'Step 6 of 8 • Scoped Google Workspace Inbox',
    title: 'Read & Reply Only to Your "JobForge" Gmail Folder',
    subtitle: 'Keep personal and payroll emails strictly private',
    description:
      'Connect Google Workspace in Settings to create and watch only a dedicated JobForge label/folder. Reply directly from the Inbox tab or inside any job card, with templates for Proposals, Adjusters, and Schedules.',
    highlights: [
      'Built for both Testing Mode ($0 up to 100 contractor accounts) and Live Mode',
    ],
    icon: Mail,
    accent: '#38BDF8',
  },
  {
    badge: 'Step 7 of 8 • Customer Directory & Analytics Radar',
    title: 'Track Lifetime Value, Lead Source ROI & Follow-Up Nudges',
    subtitle: 'Activity Feed bell keeps recent updates visible in the header',
    description:
      'Browse the Customers tab to see every property and lifetime spend per client. Open Reports to check Open Pipeline Value, Closed Revenue, Real Net Profit, Win Rate, and stale lead SMS nudges.',
    highlights: [
      'Header Bell icon logs recent stage moves, updates, and Neatbooks syncs',
    ],
    icon: BarChart3,
    accent: '#818CF8',
  },
  {
    badge: 'Step 8 of 8 • Settings, NTB Admin & Neatbooks Auto-Sync',
    title: 'Light/Dark/System Mode, Custom Fields & Silent Reversals',
    subtitle: 'Replay this walkthrough anytime from Settings → System & Walkthrough',
    description:
      'Settings in the left rail houses Brand & Theme (including Light/Dark/System mode), Pricebook, Templates, Google Review Link, and Custom Fields. NTB Admin provisions multi-tenant accounts and logs direct Neatbooks pushes (`job.closed`) and silent reversing entries (`job.reversed`).',
    highlights: [
      'Zero hardcoded passwords — production auth hooks directly to Supabase Auth',
    ],
    icon: Settings,
    accent: '#00D2FF',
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
      <div className="bg-[#0B1220] text-slate-100 rounded-3xl shadow-2xl border border-white/15 w-full max-w-2xl overflow-hidden flex flex-col">
        <div className="h-1.5 w-full bg-slate-800">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${((stepIndex + 1) / STEPS.length) * 100}%`,
              backgroundColor: step.accent,
            }}
          />
        </div>

        <div className="px-6 py-4 bg-[#0F172A] border-b border-white/10 flex items-center justify-between">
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

        <div className="p-6 sm:p-8 space-y-5">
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

        <div className="px-6 py-4 bg-[#0F172A] border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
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
