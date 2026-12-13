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
  Palette,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';

const STEPS = [
  {
    badge: 'Step 1 of 6 • Welcome',
    title: 'Welcome to JobForge Field & Exterior CRM',
    subtitle: 'Engineered by NTB Development • Built for Speed in the Driveway & Office',
    description:
      'JobForge replaces messy spreadsheets and whiteboards with a fast, offline-ready Split-Pane Workspace. Everything you need—from capturing a phone lead in under 60 seconds to sending a signed proposal—lives on one screen.',
    highlights: [
      'Works on your iPhone in the field and syncs with your desktop workspace',
      'Keeps multiple jobs per property organized under one address',
      'Automatically prepares completed jobs for your Neatbooks accounting ledger',
    ],
    icon: Sparkles,
    accent: '#00D2FF',
  },
  {
    badge: 'Step 2 of 6 • Lead Capture & Pipeline',
    title: 'Capture Leads in <60 Seconds & Track 9 Stages',
    subtitle: 'Never lose track of a roof inspection, estimate, or deposit',
    description:
      'Click "+ Quick Lead" in the top bar whenever a homeowner or builder calls. Drag and drop cards across all 9 pipeline stages—from New Lead and Visit Scheduled all the way to Paid & Closed—or toggle Deposit and Materials right on the card.',
    highlights: [
      'Use the top focus pills (New Leads, Visits Today, Due Today, Overdue) to filter instantly',
      'Tag insurance claims with claim numbers and adjuster contact details',
    ],
    icon: Zap,
    accent: '#FFA500',
  },
  {
    badge: 'Step 3 of 6 • Live Context Inspector',
    title: 'Inspect Aerials, Checklists & Text Updates Without Leaving the Board',
    subtitle: 'Click any job card to load the right-hand Context Inspector',
    description:
      'Selecting any job opens its live Context Inspector on the right. View roof squares & pitch, open Google Maps in one tap, log Before/During/After photos against your 6-point roofing checklist, or send one-tap SMS updates to the homeowner.',
    highlights: [
      'One-tap customer SMS templates ("On my way", "Proposal ready", "Material drop")',
      'Switch between past repairs and active replacements at the same property',
    ],
    icon: Compass,
    accent: '#38BDF8',
  },
  {
    badge: 'Step 4 of 6 • Profit Calculator, PDF Proposals & Job Costing',
    title: 'Quote With Confidence & Track Estimated vs. Real Profit',
    subtitle: 'Build Good/Better proposals, capture e-signatures, and log supplier receipts',
    description:
      'Click "View Estimate" or "Build Quote" on any job to price by Square, Linear Foot, or Flat Rate. You see your internal material, sub-labor, and overhead margins—the customer only sees a clean branded proposal they can sign on-site or save as a PDF.',
    highlights: [
      'Log actual supplier invoices (ABC Supply, dumpsters, crews) to compare Estimated vs. Real Profit',
      'Record Cash/Check payments and print or send instant customer receipts',
    ],
    icon: Calculator,
    accent: '#10B981',
  },
  {
    badge: 'Step 5 of 6 • Crew Schedule & Neatbooks Sync',
    title: 'Assign Crews on the Schedule & Sync Paid Jobs to Neatbooks',
    subtitle: 'Built-in production calendar + automated accounting handoff',
    description:
      'Use the left dock rail to switch between your 9-Stage Pipeline, the Crew & Production Schedule calendar, and the Neatbooks Sync Outbox. Whenever a job hits "Paid & Closed", its income and job expenses are queued automatically for Neatbooks.',
    highlights: [
      'Assign jobs to Crew A, Crew B, Gutters/Siding, or Owner Inspections',
      'Inspect and verify queued Neatbooks payloads anytime from the left dock',
    ],
    icon: Calendar,
    accent: '#818CF8',
  },
  {
    badge: 'Step 6 of 6 • White-Label Brand Studio',
    title: 'Upload Any Logo to Auto-Theme the Entire App',
    subtitle: 'Your brand colors, your templates—and rerun this walkthrough anytime',
    description:
      'Open "Theme / Admin" in the top-right header to upload your company logo. JobForge automatically extracts your brand colors and skins the entire workspace, or lets you pick custom colors and edit warranty templates. Need to see this tour again later? Click "Rerun Setup Walkthrough" inside Theme / Admin.',
    highlights: [
      'Automatic logo color extraction + 6 starter color presets',
      'Rerun this tutorial anytime from Theme / Admin settings',
    ],
    icon: Palette,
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
        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-slate-800">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${((stepIndex + 1) / STEPS.length) * 100}%`,
              backgroundColor: step.accent,
            }}
          />
        </div>

        {/* Header */}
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

        {/* Step Content */}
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

          {/* Step Dots */}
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

        {/* Footer Controls */}
        <div className="px-6 py-4 bg-[#0F172A] border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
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
                <span>Customize Brand Now</span>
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
