import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Calendar,
  ShieldAlert,
  CheckSquare,
  Square,
  PauseCircle,
  XCircle,
  FileText,
  Layers,
} from 'lucide-react';
import { PIPELINE_STAGES, HOLD_STATUSES } from '../data/seedData';
import { calculateJobFinancials } from '../services/dataAdapter';

export default function KanbanBoard({
  jobs,
  allJobs,
  customers,
  properties,
  onSelectJob,
  onMoveStage,
  onToggleCardCheckbox,
  onOpenEstimator,
  accentColor,
}) {
  const [draggedJobId, setDraggedJobId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);
  const [viewMode, setViewMode] = useState('pipeline');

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

  const holdLostJobs = jobs.filter((j) => Boolean(j.holdStatus));

  return (
    <div className="max-w-[1600px] mx-auto px-3 sm:px-6 py-4">
      <div className="flex items-center justify-between mb-3">
        <div className="inline-flex rounded-lg bg-slate-200/80 p-1">
          <button
            onClick={() => setViewMode('pipeline')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              viewMode === 'pipeline'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Active 9-Stage Board
          </button>
          <button
            onClick={() => setViewMode('hold_lost')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition flex items-center gap-1.5 ${
              viewMode === 'hold_lost'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>On Hold / Lost</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-300 text-slate-800 text-[10px]">
              {holdLostJobs.length}
            </span>
          </button>
        </div>

        <p className="text-xs text-slate-500 hidden sm:block">
          Tip: Drag cards between stages on desktop, or tap any card to open its full mobile job file.
        </p>
      </div>

      {viewMode === 'pipeline' ? (
        <div className="flex gap-3 overflow-x-auto pb-6 items-start">
          {PIPELINE_STAGES.map((stage) => {
            const stageJobs = jobs.filter((j) => !j.holdStatus && j.stage === stage);
            const stageTotal = stageJobs.reduce(
              (sum, j) => sum + calculateJobFinancials(j).contractTotal,
              0
            );
            const isOver = dragOverStage === stage;

            return (
              <div
                key={stage}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverStage(stage);
                }}
                onDragLeave={() => setDragOverStage(null)}
                onDrop={(e) => handleDrop(e, stage)}
                className={`w-[285px] sm:w-[300px] shrink-0 rounded-xl border transition-colors flex flex-col max-h-[calc(100vh-230px)] ${
                  isOver
                    ? 'bg-orange-50/80 border-orange-400'
                    : 'bg-slate-200/70 border-slate-300/80'
                }`}
              >
                <div className="p-3 border-b border-slate-300/70 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="font-bold text-xs uppercase tracking-wide text-slate-800">
                        {stage}
                      </h2>
                      <span className="px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-white text-slate-700 shadow-xs">
                        {stageJobs.length}
                      </span>
                    </div>
                    {stageTotal > 0 && (
                      <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                        ${stageTotal.toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-2 space-y-2.5 overflow-y-auto flex-1">
                  {stageJobs.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-300 rounded-lg">
                      Drop job here
                    </div>
                  ) : (
                    stageJobs.map((job) => (
                      <JobCard
                        key={job.id}
                        job={job}
                        allJobs={allJobs}
                        customer={customers.find((c) => c.id === job.customerId)}
                        property={properties.find((p) => p.id === job.propertyId)}
                        todayStr={todayStr}
                        onDragStart={handleDragStart}
                        onSelectJob={onSelectJob}
                        onToggleCardCheckbox={onToggleCardCheckbox}
                        onOpenEstimator={onOpenEstimator}
                        accentColor={accentColor}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HOLD_STATUSES.map((status) => {
            const list = holdLostJobs.filter((j) => j.holdStatus === status);
            return (
              <div
                key={status}
                className="rounded-xl bg-slate-200/70 border border-slate-300 p-3 space-y-2.5"
              >
                <div className="flex items-center gap-2 pb-2 border-b border-slate-300">
                  {status === 'On Hold' ? (
                    <PauseCircle className="w-4 h-4 text-amber-600" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600" />
                  )}
                  <h3 className="font-bold text-sm text-slate-800">
                    {status} ({list.length})
                  </h3>
                </div>
                {list.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">
                    No jobs currently marked {status}.
                  </p>
                ) : (
                  list.map((job) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      allJobs={allJobs}
                      customer={customers.find((c) => c.id === job.customerId)}
                      property={properties.find((p) => p.id === job.propertyId)}
                      todayStr={todayStr}
                      onDragStart={handleDragStart}
                      onSelectJob={onSelectJob}
                      onToggleCardCheckbox={onToggleCardCheckbox}
                      onOpenEstimator={onOpenEstimator}
                      accentColor={accentColor}
                    />
                  ))
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function JobCard({
  job,
  allJobs,
  customer,
  property,
  todayStr,
  onDragStart,
  onSelectJob,
  onToggleCardCheckbox,
  onOpenEstimator,
  accentColor,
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
      className="bg-white rounded-lg p-3 shadow-sm border border-slate-200 hover:border-slate-400 cursor-pointer transition group space-y-2"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-bold text-sm text-slate-900 group-hover:text-orange-600 transition leading-snug">
            {customer?.name || 'Unknown Customer'}
          </h3>
          <p className="text-xs font-medium text-slate-700 mt-0.5">{job.title}</p>
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          {job.isInsurance && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 text-[10px] font-bold">
              <ShieldAlert className="w-3 h-3" />
              INS
            </span>
          )}
          {propertyJobCount > 1 && (
            <span
              title="Multiple jobs on file at this address"
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold"
            >
              <Layers className="w-3 h-3" />
              {propertyJobCount} jobs
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 gap-1">
        <a
          href={`https://maps.google.com/?q=${encodeURIComponent(property?.address || '')}`}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 hover:text-blue-600 truncate"
          title="Open in Maps"
        >
          <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{property?.address}</span>
        </a>
        {customer?.phone && (
          <a
            href={`tel:${customer.phone}`}
            onClick={(e) => e.stopPropagation()}
            className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-emerald-600 shrink-0"
            title={`Call ${customer.phone}`}
          >
            <Phone className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      <div className="flex items-center justify-between pt-0.5">
        <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">
          {customer?.leadSource || 'Direct'}
        </span>

        {fin.contractTotal > 0 ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenEstimator(job.id);
            }}
            className="text-xs font-bold text-slate-900 hover:underline flex items-center gap-1"
          >
            <span>${fin.contractTotal.toLocaleString()}</span>
            {fin.balanceDue === 0 && job.payments?.length > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800">
                PAID
              </span>
            )}
          </button>
        ) : (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenEstimator(job.id);
            }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold hover:underline"
            style={{ color: accentColor }}
          >
            <FileText className="w-3 h-3" />
            Build Quote
          </button>
        )}
      </div>

      <div
        className={`rounded-md px-2 py-1.5 text-[11px] flex items-center justify-between gap-2 ${
          isOverdue
            ? 'bg-rose-50 text-rose-800 border border-rose-200'
            : isDueToday
            ? 'bg-amber-50 text-amber-900 border border-amber-200'
            : 'bg-slate-50 text-slate-600 border border-slate-100'
        }`}
      >
        <span className="truncate font-medium">{job.nextAction || 'Set next step'}</span>
        {job.nextActionDue && (
          <span className="inline-flex items-center gap-0.5 shrink-0 font-semibold">
            <Calendar className="w-3 h-3" />
            {job.nextActionDue.slice(5)}
          </span>
        )}
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className="pt-1 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600"
      >
        <button
          onClick={() => onToggleCardCheckbox(job.id, 'depositChecked')}
          className="inline-flex items-center gap-1 hover:text-slate-900"
        >
          {job.depositChecked ? (
            <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <Square className="w-3.5 h-3.5 text-slate-400" />
          )}
          <span>Deposit</span>
        </button>

        <button
          onClick={() => onToggleCardCheckbox(job.id, 'materialsChecked')}
          className="inline-flex items-center gap-1 hover:text-slate-900"
        >
          {job.materialsChecked ? (
            <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <Square className="w-3.5 h-3.5 text-slate-400" />
          )}
          <span>Materials</span>
        </button>
      </div>
    </div>
  );
}
