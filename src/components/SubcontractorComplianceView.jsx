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
import { HardHat, ShieldAlert, CheckCircle2, Plus, DollarSign, MessageSquare, CloudRain, Trash2 } from 'lucide-react';

export default function SubcontractorComplianceView({
  subcontractors = [],
  setSubcontractors,
  jobs = [],
  branding,
}) {
  const [newName, setNewName] = useState('');
  const [newTrade, setNewTrade] = useState('Roofing');
  const [newRate, setNewRate] = useState('');

  const todayMs = Date.now();
  const daysUntil = (iso) => {
    if (!iso) return 999;
    return Math.ceil((new Date(iso).getTime() - todayMs) / 86400000);
  };

  const handleAddSub = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setSubcontractors([
      ...subcontractors,
      {
        id: `sub-${Date.now()}`,
        name: newName.trim(),
        trade: newTrade,
        phone: '',
        defaultRate: newRate.trim() || 'TBD',
        w9OnFile: false,
        glExpiration: '',
        wcExpiration: '',
        payouts: [],
      },
    ]);
    setNewName('');
    setNewRate('');
  };

  const handleAddPayout = (subId, amount, type) => {
    const amt = Number(amount);
    if (!amt) return;
    setSubcontractors(
      subcontractors.map((s) =>
        s.id === subId
          ? {
              ...s,
              payouts: [
                {
                  id: `sp-${Date.now()}`,
                  jobTitle: 'Job Payout / Extra',
                  amount: amt,
                  type,
                  status: 'Owed',
                  date: new Date().toISOString().split('T')[0],
                },
                ...(s.payouts || []),
              ],
            }
          : s
      )
    );
  };

  return (
    <div className="flex-1 min-w-0 overflow-y-auto bg-theme-bg p-4 sm:p-6 pb-20 md:pb-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
            <HardHat className="w-5 h-5 text-theme-accent" />
            <span>Phase 2B — Subcontractors, Compliance &amp; Payouts</span>
          </h2>
          <p className="text-xs text-slate-400">
            Track agreed rates, W-9 status, GL &amp; Workers&apos; Comp expiration alerts, payouts, balances owed, and no-login SMS work orders.
          </p>
        </div>
      </div>

      {/* Add Subcontractor */}
      <form onSubmit={handleAddSub} className="p-4 rounded-2xl bg-theme-surface border border-white/10 grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Crew / Subcontractor Name..."
          className="px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-white"
        />
        <input
          type="text"
          value={newTrade}
          onChange={(e) => setNewTrade(e.target.value)}
          placeholder="Trade (Roofing, Gutters...)"
          className="px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-white"
        />
        <input
          type="text"
          value={newRate}
          onChange={(e) => setNewRate(e.target.value)}
          placeholder="Agreed Rate (e.g. $95/sq)"
          className="px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-white"
        />
        <button type="submit" className="px-4 py-2 rounded-xl bg-theme-accent text-theme-accentText font-extrabold inline-flex items-center justify-center gap-1">
          <Plus className="w-3.5 h-3.5" />
          <span>Add Subcontractor</span>
        </button>
      </form>

      {/* Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {subcontractors.map((sub) => {
          const glDays = daysUntil(sub.glExpiration);
          const wcDays = daysUntil(sub.wcExpiration);
          const owed = (sub.payouts || []).filter((p) => p.status === 'Owed').reduce((s, p) => s + Number(p.amount), 0);
          const paid = (sub.payouts || []).filter((p) => p.status === 'Paid').reduce((s, p) => s + Number(p.amount), 0);

          const badgeFor = (label, days, dateStr) => {
            if (!dateStr) return <span className="px-2 py-0.5 rounded bg-white/5 text-slate-400 text-[10px] font-bold">{label}: Not set</span>;
            if (days < 0) return <span className="px-2 py-0.5 rounded bg-rose-950/70 text-rose-300 border border-rose-500/40 text-[10px] font-extrabold">{label}: EXPIRED ({dateStr})</span>;
            if (days <= 30) return <span className="px-2 py-0.5 rounded bg-amber-950/70 text-amber-300 border border-amber-500/40 text-[10px] font-extrabold">{label}: {days}d left</span>;
            return <span className="px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">{label}: OK ({dateStr})</span>;
          };

          return (
            <div key={sub.id} className="rounded-2xl bg-theme-surface border border-white/10 p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-white">{sub.name}</h3>
                  <p className="text-[11px] text-slate-400">
                    {sub.trade} &bull; Rate: <strong className="text-theme-accent">{sub.defaultRate}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <a
                    href={`sms:${sub.phone || ''}?body=${encodeURIComponent(`WORK ORDER from ${branding.companyName}: Please check your next scheduled install date and confirm crew readiness.`)}`}
                    className="px-2.5 py-1.5 rounded-lg bg-theme-card border border-white/15 text-[10px] font-bold text-[#00D2FF] inline-flex items-center gap-1"
                    title="Send No-Login SMS Work Order"
                  >
                    <MessageSquare className="w-3 h-3" />
                    SMS Work Order
                  </a>
                  <a
                    href={`sms:${sub.phone || ''}?body=${encodeURIComponent(`WEATHER DELAY from ${branding.companyName}: Today's job is paused due to weather. We will confirm the rescheduled date shortly.`)}`}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-950/40 border border-amber-500/30 text-[10px] font-bold text-amber-300 inline-flex items-center gap-1"
                    title="Send Weather-Delay Notice"
                  >
                    <CloudRain className="w-3 h-3" />
                    Weather Delay
                  </a>
                </div>
              </div>

              {/* Compliance Badges */}
              <div className="flex flex-wrap items-center gap-1.5">
                <label className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-theme-card border border-white/10 text-[10px] font-bold text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(sub.w9OnFile)}
                    onChange={() =>
                      setSubcontractors(subcontractors.map((x) => (x.id === sub.id ? { ...x, w9OnFile: !x.w9OnFile } : x)))
                    }
                  />
                  <span>W-9 On File</span>
                </label>
                {badgeFor('GL', glDays, sub.glExpiration)}
                {badgeFor("Workers' Comp", wcDays, sub.wcExpiration)}
              </div>

              {/* Editable expiration dates */}
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-0.5">GL Policy Expiration</label>
                  <input
                    type="date"
                    value={sub.glExpiration || ''}
                    onChange={(e) => setSubcontractors(subcontractors.map((x) => (x.id === sub.id ? { ...x, glExpiration: e.target.value } : x)))}
                    className="w-full px-2 py-1 rounded-lg bg-theme-card border border-white/10 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-0.5">Workers&apos; Comp Expiration</label>
                  <input
                    type="date"
                    value={sub.wcExpiration || ''}
                    onChange={(e) => setSubcontractors(subcontractors.map((x) => (x.id === sub.id ? { ...x, wcExpiration: e.target.value } : x)))}
                    className="w-full px-2 py-1 rounded-lg bg-theme-card border border-white/10 text-white"
                  />
                </div>
              </div>

              {/* Payouts & Balances Owed */}
              <div className="pt-3 border-t border-white/10 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-300 flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                    Paid: ${paid.toLocaleString()} &bull; <span className="text-amber-300">Owed: ${owed.toLocaleString()}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const amt = window.prompt('Enter payout / extra amount ($):', '250');
                      if (amt) handleAddPayout(sub.id, amt, 'Extra / Job');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-theme-card border border-white/15 text-[10px] font-extrabold text-theme-accent"
                  >
                    + Log Payout / Extra
                  </button>
                </div>

                {(sub.payouts || []).map((p) => (
                  <div key={p.id} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-theme-card border border-white/5 text-[11px]">
                    <span className="text-slate-200 font-semibold">{p.jobTitle} ({p.type}) — {p.date}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white">${Number(p.amount).toLocaleString()}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSubcontractors(
                            subcontractors.map((x) =>
                              x.id === sub.id
                                ? { ...x, payouts: x.payouts.map((y) => (y.id === p.id ? { ...y, status: y.status === 'Paid' ? 'Owed' : 'Paid' } : y)) }
                                : x
                            )
                          )
                        }
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${p.status === 'Paid' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}
                      >
                        {p.status}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
