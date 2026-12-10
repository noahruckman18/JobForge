import React from 'react';
import {
  Search,
  Plus,
  Download,
  ShieldCheck,
  RotateCcw,
  Wifi,
  WifiOff,
  Sparkles,
  Calendar,
  Clock,
  AlertTriangle,
} from 'lucide-react';

export default function HeaderBar({
  branding,
  searchQuery,
  setSearchQuery,
  jobs,
  todayFilter,
  setTodayFilter,
  onOpenQuickLead,
  onOpenSuperAdmin,
  onExportBackup,
  onResetDemo,
  isOnline,
}) {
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
    <header
      className="sticky top-0 z-30 border-b border-cyan-500/15 backdrop-blur-xl"
      style={{ backgroundColor: branding.primaryColor || '#0B1626' }}
    >
      <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand Identity */}
        <div className="flex items-center gap-3">
          {branding.logoDataUrl ? (
            <img
              src={branding.logoDataUrl}
              alt={branding.companyName}
              className="h-9 w-9 rounded-xl object-contain bg-white p-1 ring-1 ring-cyan-400/30"
            />
          ) : (
            <div
              className="h-9 w-9 rounded-xl flex items-center justify-center font-extrabold text-sm tracking-tight text-slate-950 shadow-md shadow-cyan-500/20"
              style={{
                background: `linear-gradient(135deg, ${branding.accentColor || '#00B4D8'}, #38BDF8)`,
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
              <span className="font-semibold text-xs sm:text-sm text-cyan-300">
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

        {/* Compact Today Focus Pills (Integrated into Ocean Crest Header) */}
        <div className="order-3 xl:order-2 flex items-center gap-1.5 overflow-x-auto w-full xl:w-auto pb-0.5 xl:pb-0">
          <button
            onClick={() => toggleFilter('new_leads')}
            className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
              todayFilter === 'new_leads'
                ? 'bg-[#00B4D8] text-slate-950 border-[#00B4D8]'
                : 'bg-[#0F1E33] text-slate-300 border-slate-700/70 hover:border-cyan-500/40'
            }`}
          >
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span>New Leads ({newLeadsCount})</span>
          </button>

          <button
            onClick={() => toggleFilter('visits_today')}
            className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
              todayFilter === 'visits_today'
                ? 'bg-[#00B4D8] text-slate-950 border-[#00B4D8]'
                : 'bg-[#0F1E33] text-slate-300 border-slate-700/70 hover:border-cyan-500/40'
            }`}
          >
            <Calendar className="w-3 h-3 text-indigo-400" />
            <span>Visits Today ({visitsTodayCount})</span>
          </button>

          <button
            onClick={() => toggleFilter('due_today')}
            className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
              todayFilter === 'due_today'
                ? 'bg-amber-400 text-slate-950 border-amber-400'
                : 'bg-[#0F1E33] text-slate-300 border-slate-700/70 hover:border-amber-400/40'
            }`}
          >
            <Clock className="w-3 h-3 text-amber-400" />
            <span>Due Today ({dueTodayCount})</span>
          </button>

          <button
            onClick={() => toggleFilter('overdue')}
            className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
              todayFilter === 'overdue'
                ? 'bg-rose-500 text-white border-rose-500'
                : overdueCount > 0
                ? 'bg-rose-950/60 text-rose-300 border-rose-500/40 hover:border-rose-400'
                : 'bg-[#0F1E33] text-slate-400 border-slate-700/70'
            }`}
          >
            <AlertTriangle className="w-3 h-3 text-rose-400" />
            <span>Overdue ({overdueCount})</span>
          </button>
        </div>

        {/* Search & Quick Actions */}
        <div className="order-2 xl:order-3 flex items-center gap-2">
          <div className="relative w-44 sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, address..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#0F1E33] border border-slate-700/80 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#00B4D8] transition"
            />
          </div>

          <button
            onClick={onOpenQuickLead}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-extrabold text-xs text-slate-950 shadow-md shadow-cyan-500/20 hover:brightness-110 active:scale-[0.98] transition"
            style={{ backgroundColor: branding.accentColor || '#00B4D8' }}
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Quick Lead</span>
          </button>

          <button
            onClick={onExportBackup}
            title="Export JSON Backup"
            className="p-2 rounded-xl bg-[#0F1E33] hover:bg-[#152742] border border-slate-700/70 text-slate-300 hover:text-white transition hidden sm:inline-flex"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onResetDemo}
            title="Reset Sample Data"
            className="p-2 rounded-xl bg-[#0F1E33] hover:bg-[#152742] border border-slate-700/70 text-slate-300 hover:text-white transition hidden md:inline-flex"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onOpenSuperAdmin}
            title="White-Label & Template Settings"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#0F1E33] hover:bg-[#152742] border border-slate-700/70 text-xs font-bold text-cyan-300 transition"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Admin</span>
          </button>
        </div>
      </div>
    </header>
  );
}
