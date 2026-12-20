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
  BarChart3,
  TrendingUp,
  DollarSign,
  Target,
  AlertCircle,
  Mail,
  MessageSquare,
  Briefcase,
} from 'lucide-react';
import { calculateJobFinancials } from '../services/dataAdapter';

export default function AnalyticsDashboardView({
  jobs,
  customers,
  branding,
  onSelectJob,
  setBoardView,
  setIsInspectorOpen,
}) {
  const closedJobs = jobs.filter((j) => j.stage === 'Paid & Closed');
  const openJobs = jobs.filter((j) => !j.holdStatus && j.stage !== 'Paid & Closed');
  const lostJobs = jobs.filter((j) => j.holdStatus === 'Lost');

  const closedRevenue = closedJobs.reduce(
    (sum, j) => sum + calculateJobFinancials(j).contractTotal,
    0
  );
  const closedRealProfit = closedJobs.reduce((sum, j) => {
    const f = calculateJobFinancials(j);
    return sum + (f.hasActualExpenses ? f.realNetProfit : f.netProfit);
  }, 0);
  const openPipelineValue = openJobs.reduce(
    (sum, j) => sum + calculateJobFinancials(j).contractTotal,
    0
  );

  const decidedCount = closedJobs.length + lostJobs.length;
  const winRate =
    decidedCount > 0 ? ((closedJobs.length / decidedCount) * 100).toFixed(0) : '100';

  // Lead Source Breakdown
  const sourceMap = new Map();
  jobs.forEach((j) => {
    const cust = customers.find((c) => c.id === j.customerId);
    const src = cust?.leadSource || 'Direct';
    const fin = calculateJobFinancials(j);
    const prev = sourceMap.get(src) || { count: 0, value: 0, closed: 0 };
    sourceMap.set(src, {
      count: prev.count + 1,
      value: prev.value + fin.contractTotal,
      closed: prev.closed + (j.stage === 'Paid & Closed' ? 1 : 0),
    });
  });
  const sourceStats = Array.from(sourceMap.entries()).sort((a, b) => b[1].value - a[1].value);
  const maxSourceVal = Math.max(1, ...sourceStats.map((s) => s[1].value));

  // Feature 6: Stale Lead & Estimate Follow-Up Nudges
  // Receivables / Aging Breakdown (Awaiting Payment)
  const unpaidJobs = jobs.filter(
    (j) => !j.holdStatus && j.stage === 'Work Complete / Awaiting Payment'
  );
  const ageBuckets = { b0_15: 0, b16_30: 0, b30p: 0 };
  const nowMs = Date.now();
  unpaidJobs.forEach((j) => {
    const due = j.nextActionDue ? new Date(j.nextActionDue).getTime() : nowMs;
    const days = Math.max(0, Math.floor((nowMs - due) / 86400000));
    const bal = calculateJobFinancials(j).balanceDue;
    if (days <= 15) ageBuckets.b0_15 += bal;
    else if (days <= 30) ageBuckets.b16_30 += bal;
    else ageBuckets.b30p += bal;
  });

  const todayStr = new Date().toISOString().split('T')[0];
  const staleFollowUps = openJobs.filter(
    (j) =>
      j.stage === 'New Lead' ||
      j.stage === 'Estimate Sent' ||
      (j.nextActionDue && j.nextActionDue <= todayStr)
  );

  return (
    <div className="flex-1 min-w-0 overflow-y-auto bg-theme-bg p-4 sm:p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-theme-accent" />
            <span>Sales Analytics &amp; Follow-Up Radar</span>
          </h2>
          <p className="text-xs text-slate-400">
            Real-time pipeline value, Lead Source ROI, and automated stale lead nudges for{' '}
            {branding.companyName}
          </p>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-theme-surface border border-white/10">
          <p className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5 text-theme-accent" />
            Open Pipeline Value
          </p>
          <p className="text-2xl font-black text-white mt-1">
            ${openPipelineValue.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{openJobs.length} active jobs</p>
        </div>

        <div className="p-4 rounded-2xl bg-theme-surface border border-white/10">
          <p className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            Closed Revenue
          </p>
          <p className="text-2xl font-black text-emerald-400 mt-1">
            ${closedRevenue.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{closedJobs.length} paid &amp; closed</p>
        </div>

        <div className="p-4 rounded-2xl bg-theme-surface border border-emerald-500/30">
          <p className="text-[10px] font-bold uppercase text-emerald-400">
            Real Net Profit (Closed)
          </p>
          <p className="text-2xl font-black text-emerald-300 mt-1">
            ${closedRealProfit.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {closedRevenue > 0
              ? `${((closedRealProfit / closedRevenue) * 100).toFixed(1)}% net margin`
              : '—'}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-theme-surface border border-white/10">
          <p className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
            <Target className="w-3.5 h-3.5 text-[#00D2FF]" />
            Close / Win Rate
          </p>
          <p className="text-2xl font-black text-white mt-1">{winRate}%</p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {closedJobs.length} won / {lostJobs.length} lost
          </p>
        </div>
      </div>

      {/* Receivables Aging Breakdown */}
      <div className="rounded-2xl bg-theme-surface border border-white/10 p-5 space-y-3">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
          Receivables / Unpaid Balance Aging ({unpaidJobs.length} Job{unpaidJobs.length !== 1 ? 's' : ''})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-theme-card border border-emerald-500/25">
            <span className="text-[10px] font-bold uppercase text-emerald-400">0–15 Days</span>
            <p className="text-lg font-black text-white mt-0.5">${ageBuckets.b0_15.toLocaleString()}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-theme-card border border-amber-500/25">
            <span className="text-[10px] font-bold uppercase text-amber-300">16–30 Days</span>
            <p className="text-lg font-black text-white mt-0.5">${ageBuckets.b16_30.toLocaleString()}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-theme-card border border-rose-500/30">
            <span className="text-[10px] font-bold uppercase text-rose-400">30+ Days Overdue</span>
            <p className="text-lg font-black text-rose-300 mt-0.5">${ageBuckets.b30p.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lead Source ROI Bars */}
        <div className="rounded-2xl bg-theme-surface border border-white/10 p-5 space-y-4">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
            Lead Source Revenue Breakdown
          </h3>
          <div className="space-y-3">
            {sourceStats.map(([src, stats]) => (
              <div key={src} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-slate-200">
                    {src} ({stats.count} job{stats.count !== 1 ? 's' : ''})
                  </span>
                  <span className="font-extrabold text-theme-accent">
                    ${stats.value.toLocaleString()}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-theme-card overflow-hidden">
                  <div
                    className="h-full rounded-full bg-theme-accent"
                    style={{ width: `${Math.max(6, (stats.value / maxSourceVal) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Automated Stale Lead & Follow-Up Nudges */}
        <div className="rounded-2xl bg-theme-surface border border-amber-500/25 p-5 space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4" />
            <span>Follow-Up Nudges ({staleFollowUps.length})</span>
          </h3>

          <div className="space-y-2.5 max-h-80 overflow-y-auto">
            {staleFollowUps.length === 0 ? (
              <p className="text-xs text-slate-400">All leads are caught up!</p>
            ) : (
              staleFollowUps.map((j) => {
                const cust = customers.find((c) => c.id === j.customerId);
                return (
                  <div
                    key={j.id}
                    className="p-3 rounded-xl bg-theme-card border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">{cust?.name} — {j.title}</p>
                      <p className="text-[11px] text-slate-400">
                        Stage: <strong className="text-theme-accent">{j.stage}</strong> • Due:{' '}
                        {j.nextActionDue || 'Today'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`sms:${cust?.phone || ''}?body=${encodeURIComponent(
                          `Hi ${cust?.name?.split(' ')[0] || 'there'}, just checking in from ${branding.companyName} regarding ${j.title}!`
                        )}`}
                        className="p-1.5 rounded-lg bg-theme-surface border border-white/10 text-emerald-400"
                        title="Send Follow-Up SMS"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </a>
                      <button
                        onClick={() => {
                          onSelectJob(j.id);
                          setBoardView('pipeline');
                          setIsInspectorOpen(true);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-theme-accent text-theme-accentText text-[11px] font-extrabold inline-flex items-center gap-1"
                      >
                        <Briefcase className="w-3 h-3" />
                        Open
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
