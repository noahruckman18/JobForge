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
} from 'lucide-react';
import { PIPELINE_STAGES, HOLD_STATUSES, STAGE_ACCENTS } from '../data/seedData';
import { calculateJobFinancials } from '../services/dataAdapter';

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
  const [draggedJobId, setDraggedJobId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);

  const todayStr = new Date().toISOString().split('T')[0];

  const handleDragStart = (e, jobId) => {
    setDraggedJobId(jobId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (e, targetStage) => {
    e.preventDefault();
    if (draggedJobId) {
      onMoveStage(draggedJobId, targetStage, '');
    }
    setDraggedJobId(null);
    setDragOverStage(null);
  };

  const visibleStages =
    boardView === 'closed'
      ? ['Paid & Closed']
      : PIPELINE_STAGES.filter((s) => s !== 'Paid & Closed');

  const displayJobs = jobs.filter((j) => {
    if (boardView === 'hold_lost') return Boolean(j.holdStatus);
    if (boardView === 'insurance') return !j.holdStatus && Boolean(j.isInsurance);
    if (boardView === 'closed') return !j.holdStatus && j.stage === 'Paid & Closed';
    return !j.holdStatus;
  });

  return (
    <div className="flex-1 min-w-0 flex flex-col bg-theme-bg overflow-hidden">
      {/* Sub-header Toolbar */}
      <div className="px-4 py-2.5 bg-theme-surface/80 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-300 shrink-0">
            Active Pipeline Board
          </h2>
          <div className="flex md:hidden items-center gap-1 ml-2">
            {[
              { id: 'pipeline', label: 'Active' },
              { id: 'insurance', label: 'Insurance' },
              { id: 'closed', label: 'Closed' },
              { id: 'hold_lost', label: 'Hold/Lost' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setBoardView(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                  boardView === tab.id
                    ? 'bg-theme-accent text-theme-accentText'
                    : 'bg-theme-card text-slate-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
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
              <span>Open Context Inspector</span>
            </>
          )}
        </button>
      </div>

      {/* Kanban Columns Stream */}
      {boardView !== 'hold_lost' ? (
        <div className="flex-1 flex gap-3 overflow-x-auto p-3.5 items-start">
          {visibleStages.map((stage) => {
            const stageJobs = displayJobs.filter((j) => j.stage === stage);
            const stageTotal = stageJobs.reduce(
              (sum, j) => sum + calculateJobFinancials(j).contractTotal,
              0
            );
            const isOver = dragOverStage === stage;
            const dotColor = STAGE_ACCENTS[stage] || branding.accentColor;

            return (
              <div
                key={stage}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverStage(stage);
                }}
                onDragLeave={() => setDragOverStage(null)}
                onDrop={(e) => handleDrop(e, stage)}
                className={`w-[265px] sm:w-[275px] shrink-0 rounded-2xl border transition-all flex flex-col max-h-[calc(100vh-125px)] ${
                  isOver
                    ? 'bg-theme-card border-theme-accent ring-2 ring-theme-accent/30'
                    : 'bg-theme-surface/95 border-white/10'
                }`}
              >
                <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: dotColor }}
                      />
                      <h3 className="font-bold text-xs text-slate-100 truncate">{stage}</h3>
                      <span className="px-1.5 py-0.2 text-[10px] font-extrabold rounded-full bg-theme-card text-theme-accent border border-white/10">
                        {stageJobs.length}
                      </span>
                    </div>
                    {stageTotal > 0 && (
                      <p className="text-[11px] font-bold text-slate-400 mt-0.5 pl-4">
                        ${stageTotal.toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-2 space-y-2 overflow-y-auto flex-1">
                  {stageJobs.length === 0 ? (
                    <div className="py-8 text-center text-[11px] font-medium text-slate-500 border border-dashed border-white/10 rounded-xl">
                      Drop job here
                    </div>
                  ) : (
                    stageJobs.map((job) => (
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
      ) : (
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
                      onToggleCardCheckbox={onToggleCardCheckbox}
                      branding={branding}
                    />
                  ))
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Clickable Mobile Footer Credit */}
      <button
        type="button"
        onClick={onOpenDeveloperInfo}
        className="md:hidden px-4 py-2.5 bg-theme-surface border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300 shrink-0 hover:bg-theme-card transition"
      >
        <div className="flex items-center gap-2">
          <img
            src={branding?.developerLogoUrl || './ntb-app-icon-color.jpeg'}
            alt="NTB Development"
            className="w-5 h-5 rounded object-cover"
          />
          <span>
            Engineered by <strong className="text-white">NTB Development</strong>
          </span>
        </div>
        <span className="text-[#00D2FF] font-bold">About &amp; Services &rarr;</span>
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
  onToggleCardCheckbox,
  branding,
}) {
  const fin = calculateJobFinancials(job);
  const isOverdue =
    job.nextActionDue && job.nextActionDue < todayStr && job.stage !== 'Paid & Closed';
  const isDueToday = job.nextActionDue === todayStr && job.stage !== 'Paid & Closed';
  const propertyJobCount = allJobs.filter((j) => j.propertyId === job.propertyId).length;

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
