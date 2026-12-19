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
import {
  ArrowLeft,
  ArrowUpRight,
  Calculator,
  Globe,
  Smartphone,
  ShieldCheck,
  Code2,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

const INQUIRY_OPTIONS = [
  {
    id: 'taxes-bookkeeping',
    division: 'NTB Financial',
    title: 'Taxes or Bookkeeping',
    subtitle: 'Monthly contractor bookkeeping, job costing, Schedule C / entity strategy & tax prep',
    badge: 'Financial & Tax Advisory',
    accentBorder: 'border-emerald-500/40 hover:border-emerald-400',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    buttonClass: 'bg-emerald-400 hover:bg-emerald-300 text-slate-950',
    icon: Calculator,
    iconColor: 'text-emerald-400',
    url: 'https://form.jotform.com/263453856420055',
    ctaLabel: 'Start Tax & Bookkeeping Intake',
  },
  {
    id: 'custom-website',
    division: 'NTB Development',
    title: 'Custom Business Website',
    subtitle: 'Hand-coded, fast-loading responsive website with built-in lead capture & local SEO',
    badge: 'Web Engineering',
    accentBorder: 'border-[#00D2FF]/40 hover:border-[#00D2FF]',
    badgeClass: 'bg-[#00D2FF]/15 text-[#00D2FF] border-[#00D2FF]/30',
    buttonClass: 'bg-[#00D2FF] hover:brightness-110 text-slate-950',
    icon: Globe,
    iconColor: 'text-[#00D2FF]',
    url: 'https://form.jotform.com/263145075701048',
    ctaLabel: 'Start Custom Website Intake',
  },
  {
    id: 'custom-app',
    division: 'NTB Development',
    title: 'Custom App or CRM',
    subtitle: 'Mobile-first field apps, custom contractor CRMs, estimating tools & workflow automations',
    badge: 'Software Engineering',
    accentBorder: 'border-teal-400/40 hover:border-teal-300',
    badgeClass: 'bg-teal-500/15 text-teal-300 border-teal-400/30',
    buttonClass: 'bg-gradient-to-r from-[#00D2FF] to-teal-400 hover:brightness-110 text-slate-950',
    icon: Smartphone,
    iconColor: 'text-teal-300',
    url: 'https://form.jotform.com/263414126805049',
    ctaLabel: 'Start Custom App Intake',
  },
];

export default function DeveloperLandingPage({ onBackToWorkspace }) {
  return (
    <div className="min-h-screen bg-[#070D17] text-slate-100 flex flex-col">
      {/* Top Navigation Bar (Swapped above the hero logo, strictly NTB-branded) */}
      <header className="sticky top-0 z-30 bg-[#08101C]/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00D2FF]" />
            <span className="text-sm sm:text-base font-extrabold tracking-wide text-[#00D2FF]">
              NTB Enterprise LLC
            </span>
          </div>

          <button
            type="button"
            onClick={onBackToWorkspace}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111A2E] hover:bg-[#182440] border border-white/15 text-xs font-extrabold text-white transition shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#00D2FF]" />
            <span>Back to CRM Workspace</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 pt-8 sm:pt-10 pb-12 space-y-8 sm:space-y-10">
        {/* Centered Transparent NTB Enterprises LLC Logo (Enlarged hero lockup) */}
        <div className="w-full flex items-center justify-center pt-2 pb-3">
          <img
            src="./ntb-enterprises-transparent.png"
            alt="NTB Enterprises LLC"
            className="h-32 sm:h-44 md:h-52 w-auto max-w-[92%] object-contain select-none"
          />
        </div>

        <section className="rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#111D33] to-[#0B1220] border border-[#00D2FF]/25 p-6 sm:p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#00D2FF]/10 blur-3xl pointer-events-none" />
          <div className="absolute -left-24 -bottom-24 w-72 h-72 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-5 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00D2FF]/10 border border-[#00D2FF]/30 text-[#00D2FF] text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Built by Noah • NTB Development &amp; NTB Financial</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              Practical Software, Custom Websites &amp; Clean Financials for Real-World Businesses.
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Hi, I&apos;m <strong className="text-white">Noah</strong>. Through{' '}
              <strong className="text-[#00D2FF]">NTB Development</strong>, I design and engineer
              custom web applications, field-ready CRMs like JobForge, and high-converting business
              websites tailored around how you actually work—not bloated off-the-shelf software.
            </p>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              And through <strong className="text-emerald-400">NTB Financial</strong>, I help
              contractors, freelancers, and small business owners keep their books organized,
              track job profitability, and stay ahead of tax season with year-round bookkeeping and
              tax preparation.
            </p>

            <div className="pt-2 flex flex-wrap gap-3 text-xs font-semibold text-slate-200">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
                <Code2 className="w-3.5 h-3.5 text-[#00D2FF]" />
                Hand-Coded Web &amp; Mobile Apps
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                Contractor-Focused Systems
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Bookkeeping &amp; Tax Services
              </span>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-2xl font-black text-white tracking-tight">
              What are you looking to build or solve?
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Select the option that best matches your project below to open the quick intake form.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {INQUIRY_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              return (
                <a
                  key={opt.id}
                  href={opt.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`group rounded-2xl bg-[#0F172A] border ${opt.accentBorder} p-6 flex flex-col justify-between space-y-6 transition-all shadow-lg hover:-translate-y-0.5`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-11 h-11 rounded-xl bg-[#070D17] border border-white/10 flex items-center justify-center">
                        <Icon className={`w-5 h-5 ${opt.iconColor}`} />
                      </div>
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${opt.badgeClass}`}
                      >
                        {opt.badge}
                      </span>
                    </div>

                    <div>
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        {opt.division}
                      </p>
                      <h3 className="text-lg font-extrabold text-white mt-0.5 group-hover:text-[#00D2FF] transition">
                        {opt.title}
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed mt-2">
                        {opt.subtitle}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition shadow-md ${opt.buttonClass}`}
                  >
                    <span>{opt.ctaLabel}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer with explicit ntb-app-icon-color.jpeg */}
      <footer className="border-t border-white/10 bg-[#0B1220] py-5 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <img
              src="./ntb-app-icon-color.jpeg"
              alt="NTB Enterprise LLC"
              className="w-8 h-8 rounded-lg object-cover border border-[#00D2FF]/30"
            />
            <span>
              &copy; {new Date().getFullYear()} <strong className="text-white">NTB Enterprise LLC</strong> • NTB Development &amp; NTB Financial
            </span>
          </div>
          <button
            type="button"
            onClick={onBackToWorkspace}
            className="text-[#00D2FF] font-bold hover:underline"
          >
            Return to JobForge App &rarr;
          </button>
        </div>
      </footer>
    </div>
  );
}
