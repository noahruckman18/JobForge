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
import React, { useEffect, useRef, useState } from 'react';
import { Search, Plus, LayoutGrid, Mail, Calendar, Users, BarChart3, Settings, Briefcase, X } from 'lucide-react';

export default function CommandPaletteModal({
  isOpen,
  onClose,
  jobs,
  customers,
  onSelectJob,
  setBoardView,
  onOpenQuickLead,
  onOpenSettings,
  setIsInspectorOpen,
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();

  const quickActions = [
    { id: 'act-new', label: 'New Quick Lead (<60s)', icon: Plus, run: () => onOpenQuickLead() },
    { id: 'act-pipe', label: 'Go to 4-Phase Pipeline', icon: LayoutGrid, run: () => setBoardView('pipeline') },
    { id: 'act-cust', label: 'Go to Customer Directory', icon: Users, run: () => setBoardView('customers') },
    { id: 'act-inbox', label: 'Go to CRM Inbox', icon: Mail, run: () => setBoardView('inbox') },
    { id: 'act-sched', label: 'Go to Crew Schedule', icon: Calendar, run: () => setBoardView('schedule') },
    { id: 'act-rep', label: 'Go to Reports & Analytics', icon: BarChart3, run: () => setBoardView('analytics') },
    { id: 'act-set', label: 'Open Workspace Settings', icon: Settings, run: () => onOpenSettings() },
  ].filter((a) => !q || a.label.toLowerCase().includes(q));

  const matchedJobs = jobs
    .filter((j) => {
      if (!q) return true;
      const c = customers.find((x) => x.id === j.customerId);
      return (
        j.title?.toLowerCase().includes(q) ||
        c?.name?.toLowerCase().includes(q) ||
        j.id?.toLowerCase().includes(q)
      );
    })
    .slice(0, 6);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-[12vh] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-theme-surface border border-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-white/10 flex items-center gap-2.5">
          <Search className="w-4 h-4 text-theme-accent shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a job, customer, or action... (Esc to close)"
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
          />
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 space-y-3">
          {quickActions.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Quick Actions
              </p>
              {quickActions.map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.id}
                    onClick={() => {
                      act.run();
                      onClose();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-theme-card text-xs font-bold text-slate-200 hover:text-theme-accent transition text-left"
                  >
                    <Icon className="w-3.5 h-3.5 text-theme-accent" />
                    <span>{act.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {matchedJobs.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Jobs &amp; Customers
              </p>
              {matchedJobs.map((j) => {
                const c = customers.find((x) => x.id === j.customerId);
                return (
                  <button
                    key={j.id}
                    onClick={() => {
                      onSelectJob(j.id);
                      setBoardView('pipeline');
                      setIsInspectorOpen(true);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-theme-card text-xs transition text-left"
                  >
                    <span className="flex items-center gap-2 font-bold text-white truncate">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {c?.name} — {j.title}
                      </span>
                    </span>
                    <span className="text-[10px] font-bold text-theme-accent shrink-0">
                      {j.stage}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
