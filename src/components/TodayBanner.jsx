import React from 'react';
import { AlertTriangle, Calendar, Clock, Sparkles, Filter, CheckCircle2 } from 'lucide-react';

export default function TodayBanner({
  jobs,
  customers,
  properties,
  activeFilter,
  setActiveFilter,
  onSelectJob,
  accentColor,
}) {
  const todayStr = new Date().toISOString().split('T')[0];

  const activeJobs = jobs.filter((j) => !j.holdStatus && j.stage !== 'Paid & Closed');

  const newLeads = activeJobs.filter((j) => j.stage === 'New Lead');
  const visitsToday = activeJobs.filter(
    (j) => j.stage === 'Visit Scheduled' && j.nextActionDue === todayStr
  );
  const dueToday = activeJobs.filter((j) => j.nextActionDue === todayStr);
  const overdue = activeJobs.filter((j) => j.nextActionDue && j.nextActionDue < todayStr);

  const toggleFilter = (key) => {
    setActiveFilter((prev) => (prev === key ? 'all' : key));
  };

  const priorityQueue = [...overdue, ...dueToday].filter(
    (job, idx, arr) => arr.findIndex((x) => x.id === job.id) === idx
  );

  return (
    <section className="bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 py-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-1">
              Today&apos;s Focus:
            </span>

            <button
              onClick={() => toggleFilter('new_leads')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                activeFilter === 'new_leads'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>New Leads ({newLeads.length})</span>
            </button>

            <button
              onClick={() => toggleFilter('visits_today')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                activeFilter === 'visits_today'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Visits Today ({visitsToday.length})</span>
            </button>

            <button
              onClick={() => toggleFilter('due_today')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                activeFilter === 'due_today'
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Due Today ({dueToday.length})</span>
            </button>

            <button
              onClick={() => toggleFilter('overdue')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                activeFilter === 'overdue'
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Overdue ({overdue.length})</span>
            </button>

            {activeFilter !== 'all' && (
              <button
                onClick={() => setActiveFilter('all')}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 px-2 py-1"
              >
                <Filter className="w-3 h-3" />
                Show All Jobs
              </button>
            )}
          </div>

          <div className="text-xs text-slate-500 hidden lg:block">
            Active Pipeline: <strong className="text-slate-800">{activeJobs.length}</strong> open jobs
          </div>
        </div>

        {priorityQueue.length > 0 ? (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-[11px] font-semibold text-slate-400 shrink-0">
              UP NEXT:
            </span>
            {priorityQueue.map((job) => {
              const customer = customers.find((c) => c.id === job.customerId);
              const property = properties.find((p) => p.id === job.propertyId);
              const isOverdue = job.nextActionDue < todayStr;
              return (
                <button
                  key={job.id}
                  onClick={() => onSelectJob(job.id)}
                  className={`shrink-0 flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left text-xs transition ${
                    isOverdue
                      ? 'bg-rose-50/70 border-rose-200 hover:border-rose-400'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: isOverdue ? '#e11d48' : accentColor }}
                  />
                  <span className="font-semibold text-slate-800">{customer?.name}</span>
                  <span className="text-slate-500 truncate max-w-[160px]">
                    ({property?.address?.split(',')[0]})
                  </span>
                  <span className="text-slate-700 font-medium">— {job.nextAction}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-emerald-700">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>All scheduled tasks for today are caught up!</span>
          </div>
        )}
      </div>
    </section>
  );
}
