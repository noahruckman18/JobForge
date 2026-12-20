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
import React, { useState } from 'react';
import {
  Search,
  Plus,
  Download,
  RotateCcw,
  Wifi,
  WifiOff,
  Sparkles,
  Calendar,
  Clock,
  AlertTriangle,
  Bell,
  HelpCircle,
} from 'lucide-react';

export default function HeaderBar({
  branding,
  searchQuery,
  setSearchQuery,
  jobs,
  todayFilter,
  setTodayFilter,
  onOpenQuickLead,
  onExportBackup,
  onResetDemo,
  isOnline,
  activities = [],
  onOpenPageHelp,
}) {
  const [showNotifs, setShowNotifs] = useState(false);
  const todayStr = new Date().toISOString().split('T')[0];
  const activeJobs = jobs.filter((j) => !j.holdStatus && j.stage !== 'Paid & Closed');

  const newLeadsCount = activeJobs.filter((j) => j.stage === 'New Lead').length;
  const visitsTodayCount = activeJobs.filter(
    (j) => j.stage === 'Visit Scheduled' && j.nextActionDue === todayStr
  ).length;
  const dueTodayCount = activeJobs.filter((j) => j.nextActionDue === todayStr).length;
  const overdueCount = activeJobs.filter(
    (j) => j.nextActionDue && j.nextActionDue < todayStr
  ).length;

  const toggleFilter = (key) => {
    setTodayFilter((prev) => (prev === key ? 'all' : key));
  };

  return (
    <header data-tour="header-bar" className="sticky top-0 z-30 bg-theme-surface border-b border-white/10 backdrop-blur-xl">
      <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {branding.logoDataUrl ? (
            <img
              src={branding.logoDataUrl}
              alt={branding.companyName}
              className="h-9 w-9 rounded-xl object-contain bg-white p-1 ring-1 ring-white/20"
            />
          ) : (
            <div
              className="h-9 w-9 rounded-xl flex items-center justify-center font-black text-sm tracking-tight shadow-md ring-1 ring-white/15"
              style={{
                background: `linear-gradient(135deg, ${branding.accentColor}, ${branding.secondaryColor})`,
                color: '#FFFFFF',
              }}
            >
              {branding.logoText || 'VE'}
            </div>
          )}

          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base tracking-tight text-white">
                {branding.platformName}
              </span>
              <span className="text-slate-600">|</span>
              <span
                className="font-bold text-xs sm:text-sm"
                style={{ color: branding.accentColor }}
              >
                {branding.companyName}
              </span>
              <span
                className={`hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  isOnline
                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-400/20'
                    : 'bg-amber-500/10 text-amber-300 border-amber-400/20'
                }`}
              >
                {isOnline ? <Wifi className="w-2.5 h-2.5" /> : <WifiOff className="w-2.5 h-2.5" />}
                {isOnline ? 'Synced' : 'Offline'}
              </span>
            </div>
          </div>
        </div>

        <div data-tour="focus-pills" className="order-3 xl:order-2 flex items-center gap-1.5 overflow-x-auto w-full xl:w-auto pb-0.5 xl:pb-0">
          <button
            onClick={() => toggleFilter('new_leads')}
            className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
              todayFilter === 'new_leads'
                ? 'bg-theme-accent text-theme-accentText border-theme-accent'
                : 'bg-theme-card text-slate-300 border-white/10 hover:border-white/25'
            }`}
          >
            <Sparkles
              className="w-3 h-3"
              style={{ color: todayFilter === 'new_leads' ? 'currentColor' : branding.accentColor }}
            />
            <span>New Leads ({newLeadsCount})</span>
          </button>

          <button
            onClick={() => toggleFilter('visits_today')}
            className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
              todayFilter === 'visits_today'
                ? 'bg-theme-accent text-theme-accentText border-theme-accent'
                : 'bg-theme-card text-slate-300 border-white/10 hover:border-white/25'
            }`}
          >
            <Calendar className="w-3 h-3 text-indigo-400" />
            <span>Visits Today ({visitsTodayCount})</span>
          </button>

          <button
            onClick={() => toggleFilter('due_today')}
            className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
              todayFilter === 'due_today'
                ? 'bg-theme-accent text-theme-accentText border-theme-accent'
                : 'bg-theme-card text-slate-300 border-white/10 hover:border-white/25'
            }`}
          >
            <Clock
              className="w-3 h-3"
              style={{ color: todayFilter === 'due_today' ? 'currentColor' : branding.accentColor }}
            />
            <span>Due Today ({dueTodayCount})</span>
          </button>

          <button
            onClick={() => toggleFilter('overdue')}
            className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
              todayFilter === 'overdue'
                ? 'text-white border-transparent'
                : overdueCount > 0
                ? 'bg-theme-card text-rose-200 border-white/15 hover:border-white/30'
                : 'bg-theme-card text-slate-400 border-white/10'
            }`}
            style={
              todayFilter === 'overdue'
                ? { backgroundColor: branding.secondaryColor }
                : overdueCount > 0
                ? { borderColor: `${branding.secondaryColor}80` }
                : {}
            }
          >
            <AlertTriangle
              className="w-3 h-3"
              style={{ color: todayFilter === 'overdue' ? '#FFFFFF' : branding.secondaryColor }}
            />
            <span>Overdue ({overdueCount})</span>
          </button>
        </div>

        <div className="order-2 xl:order-3 flex items-center gap-2">
          <div className="relative w-44 sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, address..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-theme-card border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-theme-accent transition"
            />
          </div>

          <button
            data-tour="quick-lead-btn" onClick={onOpenQuickLead}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-extrabold text-xs bg-theme-accent text-theme-accentText shadow-md hover:brightness-110 active:scale-[0.98] transition"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Quick Lead</span>
          </button>

          {onOpenPageHelp && (
            <button
              type="button"
              onClick={onOpenPageHelp}
              title="What is this page? (?)"
              className="p-2 rounded-xl bg-theme-card hover:brightness-125 border border-[#00D2FF]/35 text-[#00D2FF] transition"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotifs((v) => !v)}
              data-tour="activity-bell" title="Activity Feed"
              className="relative p-2 rounded-xl bg-theme-card hover:brightness-125 border border-white/10 text-slate-300 hover:text-white transition"
            >
              <Bell className="w-3.5 h-3.5" />
              {activities.length > 0 && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-theme-accent text-theme-accentText text-[8px] font-black flex items-center justify-center">
                  {Math.min(activities.length, 9)}
                </span>
              )}
            </button>
            {showNotifs && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-theme-surface border border-white/15 shadow-2xl p-3 z-50 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-extrabold text-white border-b border-white/10 pb-1.5">
                  <span>Recent Activity</span>
                  <button onClick={() => setShowNotifs(false)} className="text-slate-400">Close</button>
                </div>
                {activities.length === 0 ? (
                  <p className="text-[11px] text-slate-400 py-3 text-center">No recent updates yet.</p>
                ) : (
                  <div className="max-h-56 overflow-y-auto space-y-1.5">
                    {activities.slice(0, 12).map((a) => (
                      <div key={a.id} className="text-[11px] p-2 rounded-lg bg-theme-card border border-white/5">
                        <p className="text-slate-200 font-semibold">{a.text}</p>
                        <p className="text-[9px] text-slate-500 mt-0.5">{a.time}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            onClick={onExportBackup}
            title="Export JSON Backup"
            className="p-2 rounded-xl bg-theme-card hover:brightness-125 border border-white/10 text-slate-300 hover:text-white transition hidden sm:inline-flex"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onResetDemo}
            title="Reset Sample Data"
            className="p-2 rounded-xl bg-theme-card hover:brightness-125 border border-white/10 text-slate-300 hover:text-white transition hidden md:inline-flex"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
