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
  Calendar as CalendarIcon,
  Users,
  MapPin,
  Phone,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { CREW_OPTIONS, STAGE_ACCENTS } from '../data/seedData';
import { calculateJobFinancials } from '../services/dataAdapter';

export default function ScheduleCalendarView({
  jobs,
  customers,
  properties,
  selectedJobId,
  onSelectJob,
  onUpdateJob,
  setIsInspectorOpen,
  branding,
}) {
  const [selectedCrewFilter, setSelectedCrewFilter] = useState('All Crews');
  const [weekOffset, setWeekOffset] = useState(0);
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar' | 'matrix'

  const activeJobs = jobs.filter((j) => !j.holdStatus && j.stage !== 'Paid & Closed');

  const filteredByCrew = activeJobs.filter((j) => {
    if (selectedCrewFilter === 'All Crews') return true;
    return (j.assignedCrew || 'Unassigned') === selectedCrewFilter;
  });

  // Build 7-day rolling schedule window
  const days = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(Date.now() + (weekOffset * 7 + idx) * 86400000);
    const iso = d.toISOString().split('T')[0];
    const label = d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
    return { iso, label, isToday: idx === 0 && weekOffset === 0 };
  });

  return (
    <div className="flex-1 min-w-0 flex flex-col bg-theme-bg overflow-hidden">
      {/* Header Bar */}
      <div className="px-4 py-3 bg-theme-surface/80 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <CalendarIcon className="w-4 h-4 text-theme-accent" />
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
            Crew &amp; Production Schedule
          </h2>
          <div className="flex items-center gap-1 ml-2">
            <button
              onClick={() => setWeekOffset((w) => w - 1)}
              className="p-1.5 rounded-lg bg-theme-card border border-white/10 text-slate-300 hover:text-white"
              title="Previous 7 Days"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setWeekOffset(0)}
              className="px-2.5 py-1 rounded-lg bg-theme-card border border-white/10 text-[11px] font-bold text-theme-accent"
            >
              Today
            </button>
            <button
              onClick={() => setWeekOffset((w) => w + 1)}
              className="p-1.5 rounded-lg bg-theme-card border border-white/10 text-slate-300 hover:text-white"
              title="Next 7 Days"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="inline-flex items-center p-0.5 rounded-lg bg-theme-card border border-white/10">
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
              viewMode === 'calendar' ? 'bg-theme-accent text-theme-accentText' : 'text-slate-400'
            }`}
          >
            7-Day Board
          </button>
          <button
            type="button"
            onClick={() => setViewMode('matrix')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
              viewMode === 'matrix' ? 'bg-theme-accent text-theme-accentText' : 'text-slate-400'
            }`}
          >
            14-Day Crew Matrix
          </button>
        </div>

        {/* Crew Filter */}
        <div className="flex items-center gap-2">
          <Users className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={selectedCrewFilter}
            onChange={(e) => setSelectedCrewFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-theme-card border border-white/15 text-xs font-bold text-white"
          >
            <option value="All Crews">All Crews ({activeJobs.length})</option>
            {CREW_OPTIONS.map((crew) => (
              <option key={crew} value={crew}>
                {crew}
              </option>
            ))}
          </select>
        </div>
      </div>

      {viewMode === 'matrix' ? (
        <div className="flex-1 overflow-auto p-4">
          <div className="rounded-2xl bg-theme-surface border border-white/10 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px] text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-theme-card/60 text-[10px] font-extrabold uppercase text-slate-400">
                  <th className="py-2.5 px-3 sticky left-0 bg-theme-surface">Crew</th>
                  {Array.from({ length: 14 }, (_, i) => {
                    const d = new Date(Date.now() + (weekOffset * 7 + i) * 86400000);
                    return (
                      <th key={i} className="py-2.5 px-2 text-center">
                        {d.toLocaleDateString('en-US', { weekday: 'short' })}
                        <br />
                        <span className="text-slate-300">{d.getDate()}</span>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {CREW_OPTIONS.filter((c) => c !== 'Unassigned').map((crew) => (
                  <tr key={crew}>
                    <td className="py-3 px-3 font-bold text-white sticky left-0 bg-theme-surface whitespace-nowrap">
                      {crew.split('—')[0]}
                    </td>
                    {Array.from({ length: 14 }, (_, i) => {
                      const d = new Date(Date.now() + (weekOffset * 7 + i) * 86400000);
                      const iso = d.toISOString().split('T')[0];
                      const count = activeJobs.filter(
                        (j) =>
                          j.assignedCrew === crew &&
                          (j.scheduledDate || j.nextActionDue) === iso
                      ).length;
                      return (
                        <td key={i} className="py-2 px-1 text-center">
                          <span
                            className={`inline-block w-8 py-1 rounded-lg text-[10px] font-extrabold ${
                              count === 0
                                ? 'bg-emerald-950/40 text-emerald-400'
                                : count === 1
                                ? 'bg-amber-950/60 text-amber-300'
                                : 'bg-rose-950/70 text-rose-300'
                            }`}
                          >
                            {count === 0 ? 'Open' : `${count}x`}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
      /* 7-Day Horizontal Schedule Grid */
      <div className="flex-1 flex gap-3 overflow-x-auto p-3.5 items-start">
        {days.map((day) => {
          const dayJobs = filteredByCrew.filter(
            (j) => (j.scheduledDate || j.nextActionDue) === day.iso
          );

          return (
            <div
              key={day.iso}
              className={`w-[275px] shrink-0 rounded-2xl border flex flex-col max-h-[calc(100vh-130px)] ${
                day.isToday
                  ? 'bg-theme-surface border-theme-accent/60 ring-1 ring-theme-accent/25'
                  : 'bg-theme-surface/90 border-white/10'
              }`}
            >
              <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-xs text-white">{day.label}</span>
                  {day.isToday && (
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-theme-accent text-theme-accentText">
                      Today
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-bold text-slate-400">{dayJobs.length}</span>
              </div>

              <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1">
                {dayJobs.length === 0 ? (
                  <div className="py-10 text-center text-[11px] text-slate-500 border border-dashed border-white/10 rounded-xl">
                    No jobs scheduled
                  </div>
                ) : (
                  dayJobs.map((job) => {
                    const customer = customers.find((c) => c.id === job.customerId);
                    const property = properties.find((p) => p.id === job.propertyId);
                    const fin = calculateJobFinancials(job);
                    const isSelected = job.id === selectedJobId;
                    const stageColor = STAGE_ACCENTS[job.stage] || branding.accentColor;

                    return (
                      <div
                        key={job.id}
                        onClick={() => {
                          onSelectJob(job.id);
                          setIsInspectorOpen(true);
                        }}
                        className={`p-3 rounded-xl border cursor-pointer transition space-y-2 ${
                          isSelected
                            ? 'bg-theme-card border-theme-accent ring-1 ring-theme-accent/50'
                            : 'bg-theme-card/90 border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className="text-[10px] font-extrabold px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor: `${stageColor}20`,
                              color: stageColor,
                            }}
                          >
                            {job.stage}
                          </span>
                          {fin.contractTotal > 0 && (
                            <span className="text-xs font-extrabold text-theme-accent">
                              ${fin.contractTotal.toLocaleString()}
                            </span>
                          )}
                        </div>

                        <div>
                          <h4 className="font-bold text-xs text-white truncate">
                            {customer?.name}
                          </h4>
                          <p className="text-[11px] text-slate-300 truncate">{job.title}</p>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 text-theme-accent shrink-0" />
                            <span className="truncate">{property?.address?.split(',')[0]}</span>
                          </span>
                          {customer?.phone && (
                            <a
                              href={`tel:${customer.phone}`}
                              onClick={(e) => e.stopPropagation()}
                              className="p-1 rounded bg-white/5 text-slate-300 hover:text-emerald-300"
                            >
                              <Phone className="w-3 h-3" />
                            </a>
                          )}
                        </div>

                        {/* Inline Crew & Date Reassignment */}
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="pt-2 border-t border-white/10 space-y-1.5"
                        >
                          <select
                            value={job.assignedCrew || 'Unassigned'}
                            onChange={(e) =>
                              onUpdateJob(job.id, { assignedCrew: e.target.value })
                            }
                            className="w-full px-2 py-1 rounded-lg bg-theme-surface border border-white/10 text-[11px] font-semibold text-slate-200"
                          >
                            {CREW_OPTIONS.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>

                          <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Reschedule:
                            </span>
                            <input
                              type="date"
                              value={job.scheduledDate || day.iso}
                              onChange={(e) =>
                                onUpdateJob(job.id, { scheduledDate: e.target.value })
                              }
                              className="px-1.5 py-0.5 rounded bg-theme-surface border border-white/10 text-[10px] text-white"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
}
