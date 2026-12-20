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
  MapPin,
  Phone,
  Calendar,
  ShieldAlert,
  CheckSquare,
  Square,
  Layers,
  PanelRightOpen,
  PanelRightClose,
  LayoutGrid,
  List,
} from 'lucide-react';
import { PIPELINE_STAGES, HOLD_STATUSES, STAGE_ACCENTS } from '../data/seedData';
import { calculateJobFinancials, exportJobsToCsv } from '../services/dataAdapter';

const PHASE_GROUPS = [
  {
    id: 'leads_visits',
    title: 'Leads & Visits',
    color: '#38BDF8',
    stages: ['New Lead', 'Visit Scheduled'],
    defaultDropStage: 'New Lead',
  },
  {
    id: 'quoting',
    title: 'Quoting',
    color: '#FFA500',
    stages: ['Estimate Needed', 'Estimate Sent'],
    defaultDropStage: 'Estimate Needed',
  },
  {
    id: 'approved_active',
    title: 'Approved & Active',
    color: '#34D399',
    stages: ['Approved', 'Work Scheduled', 'In Progress'],
    defaultDropStage: 'Approved',
  },
  {
    id: 'awaiting_payment',
    title: 'Awaiting Payment',
    color: '#F472B6',
    stages: ['Work Complete / Awaiting Payment'],
    defaultDropStage: 'Work Complete / Awaiting Payment',
  },
];

export default function SplitKanbanBoard({
  jobs,
  allJobs,
  customers,
  properties,
  selectedJobId,
  onSelectJob,
  onMoveStage,
  onToggleCardCheckbox,
  boardView,
  setBoardView,
  isInspectorOpen,
  setIsInspectorOpen,
  onOpenDeveloperInfo,
  branding,
}) {
  const [viewMode, setViewMode] = useState('board'); // 'board' | 'list'
  const [stageFilter, setStageFilter] = useState('ALL');
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkStage, setBulkStage] = useState('Approved');
  const [draggedJobId, setDraggedJobId] = useState(null);
  const [dragOverPhase, setDragOverPhase] = useState(null);

  const todayStr = new Date().toISOString().split('T')[0];

  const handleDragStart = (e, jobId) => {
    setDraggedJobId(jobId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDropOnPhase = (e, targetStage) => {
    e.preventDefault();
    if (draggedJobId) {
      onMoveStage(draggedJobId, targetStage, '');
    }
    setDraggedJobId(null);
    setDragOverPhase(null);
  };

  const baseDisplayJobs = jobs.filter((j) => {
    if (boardView === 'hold_lost') return Boolean(j.holdStatus);
    if (boardView === 'insurance') return !j.holdStatus && Boolean(j.isInsurance);
    if (boardView === 'closed') return !j.holdStatus && j.stage === 'Paid & Closed';
    return !j.holdStatus && j.stage !== 'Paid & Closed';
  });

  const displayJobs =
    stageFilter === 'ALL' || boardView === 'closed' || boardView === 'hold_lost'
      ? baseDisplayJobs
      : baseDisplayJobs.filter((j) => j.stage === stageFilter);

  const activeStagesForPills = PIPELINE_STAGES.filter((s) => s !== 'Paid & Closed');

  return (
    <div data-tour="pipeline-board" className="flex-1 min-w-0 flex flex-col bg-theme-bg overflow-hidden pb-14 md:pb-0">
      {/* Sub-header Toolbar: Title, Board|List Toggle, Inspector Button */}
      <div className="px-4 py-2.5 bg-theme-surface/80 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-300 shrink-0">
            {boardView === 'closed'
              ? 'Closed & Paid Jobs'
              : boardView === 'hold_lost'
              ? 'Hold / Lost Jobs'
              : boardView === 'insurance'
              ? 'Insurance Claims Pipeline'
              : '4-Phase Pipeline'}
          </h2>

          {/* Board | List View Switcher */}
          {boardView !== 'hold_lost' && (
            <div data-tour="view-toggle" className="inline-flex items-center p-0.5 rounded-lg bg-theme-card border border-white/10">
              <button
                type="button"
                onClick={() => setViewMode('board')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
                  viewMode === 'board'
                    ? 'bg-theme-accent text-theme-accentText'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3 h-3" />
                <span>Board</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
                  viewMode === 'list'
                    ? 'bg-theme-accent text-theme-accentText'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <List className="w-3 h-3" />
                <span>List</span>
              </button>
            </div>
          )}
        </div>

        <button
          onClick={() => setIsInspectorOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-theme-card hover:brightness-125 border border-white/15 text-xs font-bold text-theme-accent transition shrink-0"
        >
          {isInspectorOpen ? (
            <>
              <PanelRightClose className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Hide Inspector</span>
            </>
          ) : (
            <>
              <PanelRightOpen className="w-3.5 h-3.5" />
              <span>Open Inspector</span>
            </>
          )}
        </button>
      </div>

      {/* Stage Filter Pills Bar (Quick focus on any of the 9 exact stages) */}
      {boardView !== 'closed' && boardView !== 'hold_lost' && (
        <div data-tour="stage-pills" className="px-4 py-2 bg-theme-surface/40 border-b border-white/5 flex items-center gap-1.5 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() => setStageFilter('ALL')}
            className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
              stageFilter === 'ALL'
                ? 'bg-theme-accent text-theme-accentText border-theme-accent'
                : 'bg-theme-card text-slate-300 border-white/10 hover:border-white/25'
            }`}
          >
            All Active ({baseDisplayJobs.length})
          </button>
          {activeStagesForPills.map((st) => {
            const count = baseDisplayJobs.filter((j) => j.stage === st).length;
            const active = stageFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStageFilter(active ? 'ALL' : st)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                  active
                    ? 'bg-white text-slate-950 border-white'
                    : 'bg-theme-card text-slate-300 border-white/10 hover:border-white/25'
                }`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: STAGE_ACCENTS[st] || branding.accentColor }}
                />
                <span>
                  {st} ({count})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* MAIN CONTENT: Hold/Lost | Closed | 4-Phase Board | Clean Table List View */}
      {boardView === 'hold_lost' ? (
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {HOLD_STATUSES.map((status) => {
            const list = displayJobs.filter((j) => j.holdStatus === status);
            return (
              <div
                key={status}
                className="rounded-2xl bg-theme-surface border border-white/10 p-4 space-y-2.5"
              >
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-300 pb-2 border-b border-white/10">
                  {status} ({list.length})
                </h3>
                {list.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">
                    No jobs currently marked {status}.
                  </p>
                ) : (
                  list.map((job) => (
                    <ThemedJobCard
                      key={job.id}
                      job={job}
                      allJobs={allJobs}
                      customer={customers.find((c) => c.id === job.customerId)}
                      property={properties.find((p) => p.id === job.propertyId)}
                      isSelected={job.id === selectedJobId}
                      todayStr={todayStr}
                      onDragStart={handleDragStart}
                      onSelectJob={(id) => {
                        onSelectJob(id);
                        setIsInspectorOpen(true);
                      }}
                      onMoveStage={onMoveStage}
                      onToggleCardCheckbox={onToggleCardCheckbox}
                      branding={branding}
                    />
                  ))
                )}
              </div>
            );
          })}
        </div>
      ) : viewMode === 'list' || boardView === 'closed' ? (
        /* Clean Full-Width List / Table View */
        <div className="flex-1 overflow-auto p-3.5 space-y-2.5">
          {selectedIds.length > 0 && (
            <div className="px-4 py-2.5 rounded-xl bg-theme-card border border-theme-accent/50 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-white">
                {selectedIds.length} job(s) selected
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={bulkStage}
                  onChange={(e) => setBulkStage(e.target.value)}
                  className="px-2.5 py-1 rounded-lg bg-theme-surface border border-white/15 text-xs font-bold text-white"
                >
                  {PIPELINE_STAGES.map((s) => (
                    <option key={s} value={s}>
                      Move to: {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    selectedIds.forEach((id) => onMoveStage(id, bulkStage, ''));
                    setSelectedIds([]);
                  }}
                  className="px-3 py-1 rounded-lg bg-theme-accent text-theme-accentText font-extrabold"
                >
                  Apply
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const subset = displayJobs.filter((j) => selectedIds.includes(j.id));
                    exportJobsToCsv(subset, customers, properties);
                  }}
                  className="px-3 py-1 rounded-lg bg-emerald-400 text-slate-950 font-extrabold"
                >
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="px-2 py-1 text-slate-400 hover:text-white font-bold"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
          <div className="rounded-2xl bg-theme-surface border border-white/10 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-white/10 bg-theme-card/60 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-3 w-8"><input type="checkbox" checked={displayJobs.length > 0 && selectedIds.length === displayJobs.length} onChange={(e) => setSelectedIds(e.target.checked ? displayJobs.map((j) => j.id) : [])} /></th>
                  <th className="py-3 px-4">Customer &amp; Job</th>
                  <th className="py-3 px-3">Stage</th>
                  <th className="py-3 px-3">Crew</th>
                  <th className="py-3 px-3">Next Action</th>
                  <th className="py-3 px-3">Due</th>
                  <th className="py-3 px-4 text-right">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {displayJobs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500">
                      No jobs match your current filter.
                    </td>
                  </tr>
                ) : (
                  displayJobs.map((job) => {
                    const customer = customers.find((c) => c.id === job.customerId);
                    const property = properties.find((p) => p.id === job.propertyId);
                    const fin = calculateJobFinancials(job);
                    const isSelected = job.id === selectedJobId;
                    const isOverdue =
                      job.nextActionDue &&
                      job.nextActionDue < todayStr &&
                      job.stage !== 'Paid & Closed';

                    return (
                      <tr
                        key={job.id}
                        onClick={() => {
                          onSelectJob(job.id);
                          setIsInspectorOpen(true);
                        }}
                        className={`cursor-pointer transition ${
                          isSelected
                            ? 'bg-theme-card ring-1 ring-inset ring-theme-accent/60'
                            : 'hover:bg-theme-card/50'
                        }`}
                      >
                        <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}><input type="checkbox" checked={selectedIds.includes(job.id)} onChange={() => setSelectedIds((prev) => prev.includes(job.id) ? prev.filter((x) => x !== job.id) : [...prev, job.id])} /></td>
                        <td className="py-3 px-4">
                          <div className="font-extrabold text-white">{customer?.name}</div>
                          <div className="text-[11px] text-slate-400 truncate max-w-[260px]">
                            {job.title} • {property?.address?.split(',')[0]}
                          </div>
                        </td>
                        <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                          <select
                            value={job.stage}
                            onChange={(e) => onMoveStage(job.id, e.target.value, '')}
                            className="px-2 py-1 rounded-lg bg-theme-card border border-white/15 text-[11px] font-bold text-slate-100"
                          >
                            {PIPELINE_STAGES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-3 text-[11px] text-slate-300">
                          {job.assignedCrew || 'Unassigned'}
                        </td>
                        <td className="py-3 px-3 text-[11px] text-slate-300 max-w-[200px] truncate">
                          {job.nextAction || 'Set next step'}
                        </td>
                        <td className="py-3 px-3 text-[11px] font-bold">
                          <span className={isOverdue ? 'text-rose-400' : 'text-slate-300'}>
                            {job.nextActionDue || '—'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-extrabold text-theme-accent">
                          {fin.contractTotal > 0
                            ? `$${fin.contractTotal.toLocaleString()}`
                            : 'Needs Quote'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* 4-Phase Grouped Board (Fits cleanly on one screen — ZERO horizontal scrolling!) */
        <div className="flex-1 overflow-y-auto p-3.5">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5 items-start">
            {PHASE_GROUPS.map((phase) => {
              const phaseJobs = displayJobs.filter((j) => phase.stages.includes(j.stage));
              const phaseTotal = phaseJobs.reduce(
                (sum, j) => sum + calculateJobFinancials(j).contractTotal,
                0
              );
              const isOver = dragOverPhase === phase.id;

              return (
                <div
                  key={phase.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverPhase(phase.id);
                  }}
                  onDragLeave={() => setDragOverPhase(null)}
                  onDrop={(e) => handleDropOnPhase(e, phase.defaultDropStage)}
                  className={`rounded-2xl border transition-all flex flex-col min-h-[260px] ${
                    isOver
                      ? 'bg-theme-card border-theme-accent ring-2 ring-theme-accent/30'
                      : 'bg-theme-surface/95 border-white/10'
                  }`}
                >
                  <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: phase.color }}
                        />
                        <h3 className="font-extrabold text-xs text-white truncate">
                          {phase.title}
                        </h3>
                        <span className="px-1.5 py-0.2 text-[10px] font-extrabold rounded-full bg-theme-card text-theme-accent border border-white/10">
                          {phaseJobs.length}
                        </span>
                      </div>
                      {phaseTotal > 0 && (
                        <p className="text-[11px] font-bold text-slate-400 mt-0.5 pl-4">
                          ${phaseTotal.toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="p-2.5 space-y-2.5 flex-1">
                    {phaseJobs.length === 0 ? (
                      <div className="py-10 text-center text-[11px] font-medium text-slate-500 border border-dashed border-white/10 rounded-xl">
                        Drop job here
                      </div>
                    ) : (
                      phaseJobs.map((job) => (
                        <ThemedJobCard
                          key={job.id}
                          job={job}
                          allJobs={allJobs}
                          customer={customers.find((c) => c.id === job.customerId)}
                          property={properties.find((p) => p.id === job.propertyId)}
                          isSelected={job.id === selectedJobId}
                          todayStr={todayStr}
                          onDragStart={handleDragStart}
                          onSelectJob={(id) => {
                            onSelectJob(id);
                            setIsInspectorOpen(true);
                          }}
                          onMoveStage={onMoveStage}
                          onToggleCardCheckbox={onToggleCardCheckbox}
                          branding={branding}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Clickable Mobile Footer Credit */}
      <button
        type="button"
        onClick={onOpenDeveloperInfo}
        className="md:hidden px-4 py-2 bg-theme-surface border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300 shrink-0"
      >
        <div className="flex items-center gap-2">
          <img
            src={'./ntb-app-icon-color.jpeg'}
            alt="NTB Development"
            className="w-5 h-5 rounded object-cover"
          />
          <span>
            Engineered by <strong className="text-white">NTB Development</strong>
          </span>
        </div>
        <span className="text-[#00D2FF] font-bold">About &rarr;</span>
      </button>
    </div>
  );
}

function ThemedJobCard({
  job,
  allJobs,
  customer,
  property,
  isSelected,
  todayStr,
  onDragStart,
  onSelectJob,
  onMoveStage,
  onToggleCardCheckbox,
  branding,
}) {
  const fin = calculateJobFinancials(job);
  const isOverdue =
    job.nextActionDue && job.nextActionDue < todayStr && job.stage !== 'Paid & Closed';
  const isDueToday = job.nextActionDue === todayStr && job.stage !== 'Paid & Closed';
  const propertyJobCount = allJobs.filter((j) => j.propertyId === job.propertyId).length;
  const stageColor = STAGE_ACCENTS[job.stage] || branding.accentColor;

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, job.id)}
      onClick={() => onSelectJob(job.id)}
      className={`rounded-xl p-3 cursor-pointer transition-all space-y-2 border ${
        isSelected
          ? 'bg-theme-card border-theme-accent ring-1 ring-theme-accent/60 shadow-lg'
          : 'bg-theme-card/90 border-white/10 hover:border-white/25 hover:brightness-110'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="font-bold text-xs sm:text-[13px] text-white truncate">
            {customer?.name || 'Unknown Customer'}
          </h4>
          <p className="text-[11px] font-medium text-slate-300 truncate mt-0.5">{job.title}</p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {job.isInsurance && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-400/30 text-[9px] font-extrabold">
              <ShieldAlert className="w-2.5 h-2.5" />
              INS
            </span>
          )}
          {propertyJobCount > 1 && (
            <span
              title="Multiple jobs at this address"
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/10 text-theme-accent text-[9px] font-extrabold"
            >
              <Layers className="w-2.5 h-2.5" />
              {propertyJobCount}
            </span>
          )}
        </div>
      </div>

      {/* Inline Stage Selector (Move any job between all 9 stages in 2 clicks) */}
      <div onClick={(e) => e.stopPropagation()} className="flex items-center gap-1.5">
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: stageColor }}
        />
        <select
          value={job.stage}
          onChange={(e) => onMoveStage(job.id, e.target.value, '')}
          className="w-full px-2 py-1 rounded-lg bg-theme-surface border border-white/10 text-[10px] font-bold text-slate-200 focus:outline-none focus:border-theme-accent"
        >
          {PIPELINE_STAGES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-400 gap-1">
        <span className="inline-flex items-center gap-1 truncate">
          <MapPin className="w-3 h-3 text-theme-accent shrink-0" />
          <span className="truncate">{property?.address?.split(',')[0]}</span>
        </span>
        {customer?.phone && (
          <a
            href={`tel:${customer.phone}`}
            onClick={(e) => e.stopPropagation()}
            className="p-1 rounded-md bg-white/5 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-300 transition shrink-0"
            title={`Call ${customer.phone}`}
          >
            <Phone className="w-3 h-3" />
          </a>
        )}
      </div>

      <div className="flex items-center justify-between pt-0.5">
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white/5 text-slate-300">
          {customer?.leadSource || 'Direct'}
        </span>

        {fin.contractTotal > 0 ? (
          <span className="text-xs font-extrabold text-theme-accent">
            ${fin.contractTotal.toLocaleString()}
          </span>
        ) : (
          <span className="text-[10px] font-bold text-slate-400">Needs Quote</span>
        )}
      </div>

      <div
        className={`rounded-lg px-2 py-1 text-[10px] flex items-center justify-between gap-1.5 border ${
          isOverdue
            ? 'text-white border-transparent'
            : isDueToday
            ? 'bg-theme-surface text-theme-accent border-theme-accent/40'
            : 'bg-theme-surface/80 text-slate-300 border-white/5'
        }`}
        style={
          isOverdue
            ? {
                backgroundColor: `${branding.secondaryColor}35`,
                borderColor: `${branding.secondaryColor}80`,
              }
            : {}
        }
      >
        <span className="truncate font-semibold">{job.nextAction || 'Set next step'}</span>
        {job.nextActionDue && (
          <span className="inline-flex items-center gap-0.5 shrink-0 font-bold">
            <Calendar className="w-2.5 h-2.5" />
            {job.nextActionDue.slice(5)}
          </span>
        )}
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className="pt-1.5 border-t border-white/10 flex items-center justify-between text-[10px] font-semibold text-slate-400"
      >
        <button
          onClick={() => onToggleCardCheckbox(job.id, 'depositChecked')}
          className="inline-flex items-center gap-1 hover:text-white transition"
        >
          {job.depositChecked ? (
            <CheckSquare className="w-3 h-3 text-emerald-400" />
          ) : (
            <Square className="w-3 h-3 text-slate-500" />
          )}
          <span>Deposit</span>
        </button>

        <button
          onClick={() => onToggleCardCheckbox(job.id, 'materialsChecked')}
          className="inline-flex items-center gap-1 hover:text-white transition"
        >
          {job.materialsChecked ? (
            <CheckSquare className="w-3 h-3 text-emerald-400" />
          ) : (
            <Square className="w-3 h-3 text-slate-500" />
          )}
          <span>Materials</span>
        </button>
      </div>
    </div>
  );
}
