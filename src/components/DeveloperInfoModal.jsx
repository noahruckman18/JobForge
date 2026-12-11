import React from 'react';
import {
  X,
  Code2,
  Globe,
  Smartphone,
  Workflow,
  Landmark,
  Calculator,
  FileSpreadsheet,
  Building2,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
  Sliders,
} from 'lucide-react';

export default function DeveloperInfoModal({
  isOpen,
  onClose,
  branding,
  onOpenBrandStudio,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-[#0B1220] text-slate-100 rounded-2xl shadow-2xl border border-cyan-500/25 w-full max-w-3xl max-h-[92vh] overflow-y-auto">
        {/* Header Banner */}
        <div className="px-5 sm:px-7 py-5 bg-gradient-to-r from-[#0F172A] via-[#111E33] to-[#0F172A] border-b border-cyan-500/20 flex items-start justify-between gap-4 sticky top-0 z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl overflow-hidden bg-[#0F172A] border border-cyan-400/40 shadow-lg shadow-cyan-500/15 shrink-0">
              <img
                src={branding?.developerLogoUrl || './ntb-app-icon-color.jpeg'}
                alt="NTB Development"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-extrabold text-base sm:text-xl text-white tracking-tight">
                  NTB Development
                </h2>
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-[#00D2FF] border border-cyan-400/30">
                  NTB Group
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Custom Web &amp; Software Engineering • Built for Growing Service Businesses
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-7 space-y-6">
          {/* Intro Statement */}
          <div className="p-4 rounded-2xl bg-[#111A2E] border border-white/10 space-y-2">
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              <strong className="text-white">JobForge</strong> is custom-engineered by{' '}
              <strong className="text-[#00D2FF]">NTB Development</strong>—a software and web
              engineering practice dedicated to building fast, practical, mobile-first tools that
              eliminate paperwork and help contractors and small business owners run tighter
              operations.
            </p>
          </div>

          {/* Section 1: NTB Development Capabilities */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#00D2FF] flex items-center gap-1.5">
                <Code2 className="w-4 h-4" />
                <span>NTB Development — Software &amp; Web Capabilities</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-[#111A2E]/90 border border-white/10 space-y-1.5">
                <div className="flex items-center gap-2 text-white font-bold text-xs sm:text-sm">
                  <Smartphone className="w-4 h-4 text-[#00D2FF]" />
                  <span>Custom CRMs &amp; Field Apps</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Tailored job pipelines, mobile-first field photo checklists, offline-ready job
                  files, profit-preview estimators, and instant digital e-sign proposals.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#111A2E]/90 border border-white/10 space-y-1.5">
                <div className="flex items-center gap-2 text-white font-bold text-xs sm:text-sm">
                  <Globe className="w-4 h-4 text-emerald-400" />
                  <span>High-Converting Business Websites</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Hand-coded, fast-loading responsive websites engineered from scratch (no bloated
                  page builders) with built-in lead-capture estimate forms and SEO structure.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#111A2E]/90 border border-white/10 space-y-1.5">
                <div className="flex items-center gap-2 text-white font-bold text-xs sm:text-sm">
                  <Workflow className="w-4 h-4 text-teal-400" />
                  <span>Workflow &amp; Accounting Automations</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Automated webhook pipelines, customer receipt notifications, SMS/email follow-up
                  triggers, and seamless data sync directly into your bookkeeping ledger.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#111A2E]/90 border border-white/10 space-y-1.5">
                <div className="flex items-center gap-2 text-white font-bold text-xs sm:text-sm">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>White-Label SaaS &amp; Cloud Hosting</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Multi-tenant cloud databases, custom domain SSL hosting, automated daily
                  backups, and brand-matched white-label deployments.
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Adjacent NTB Group Services (NTB Financial & NTB Rentals) */}
          <div className="space-y-3 pt-2 border-t border-white/10">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Landmark className="w-4 h-4" />
              <span>Adjacent NTB Group Services — Bookkeeping, Taxes &amp; Operations</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Highlighted NTB Financial Card */}
              <div className="md:col-span-2 p-4 rounded-2xl bg-gradient-to-br from-emerald-950/60 via-[#111A2E] to-[#111A2E] border border-emerald-500/30 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                      <Calculator className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-white">NTB Financial</h4>
                      <p className="text-[11px] text-emerald-300 font-semibold">
                        Bookkeeping, Taxes &amp; Advisory
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                    Sister Division
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Because great field software works best when your numbers stay clean,{' '}
                  <strong className="text-white">NTB Financial</strong> provides dedicated
                  financial services tailored for contractors, tradespeople, and small business
                  owners:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-200 pt-0.5">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Monthly Bookkeeping &amp; Job Costing</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Business &amp; Personal Tax Preparation</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Schedule C &amp; Entity Tax Strategy</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Receipt &amp; Expense Categorization</span>
                  </div>
                </div>
              </div>

              {/* NTB Rentals Card */}
              <div className="p-4 rounded-2xl bg-[#111A2E]/90 border border-white/10 flex flex-col justify-between space-y-2.5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-teal-500/15 border border-teal-400/30 flex items-center justify-center text-teal-300">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-white">NTB Rentals</h4>
                      <p className="text-[11px] text-teal-300 font-semibold">
                        Property &amp; Real Estate
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Property management and real estate operations built with the same hands-on
                    attention to maintenance, vendor coordination, and asset care.
                  </p>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Unified NTB Group Ecosystem</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Action Bar */}
          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenBrandStudio();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-slate-200 transition"
            >
              <Sliders className="w-3.5 h-3.5 text-[#00D2FF]" />
              <span>Open Brand &amp; Theme Studio</span>
            </button>

            <div className="flex items-center gap-2">
              <a
                href={`mailto:${branding?.email || 'noahtboa@gmail.com'}?subject=${encodeURIComponent(
                  'NTB Development / NTB Financial Inquiry'
                )}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00D2FF] hover:brightness-110 text-slate-950 text-xs font-extrabold shadow-md shadow-cyan-500/20 transition"
              >
                <span>Inquire About Custom Software or Taxes</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
