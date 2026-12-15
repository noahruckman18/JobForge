import React from 'react';
import {
  LayoutGrid,
  Mail,
  Calendar,
  PauseCircle,
  ShieldAlert,
  CheckCircle2,
  PlusCircle,
  ArrowLeftRight,
} from 'lucide-react';

export default function LeftDockRail({
  boardView,
  setBoardView,
  jobs,
  unreadEmailCount,
  outboxCount,
  onOpenQuickLead,
  onOpenNeatbooksSync,
  onOpenDeveloperInfo,
}) {
  const activeCount = jobs.filter((j) => !j.holdStatus && j.stage !== 'Paid & Closed').length;
  const holdLostCount = jobs.filter((j) => Boolean(j.holdStatus)).length;
  const insuranceCount = jobs.filter((j) => j.isInsurance && !j.holdStatus).length;
  const closedCount = jobs.filter((j) => j.stage === 'Paid & Closed').length;

  const navItems = [
    {
      id: 'pipeline',
      label: 'Pipeline',
      icon: LayoutGrid,
      badge: activeCount,
    },
    {
      id: 'inbox',
      label: 'Inbox',
      icon: Mail,
      badge: unreadEmailCount,
    },
    {
      id: 'schedule',
      label: 'Schedule',
      icon: Calendar,
      badge: 0,
    },
    {
      id: 'insurance',
      label: 'Insurance',
      icon: ShieldAlert,
      badge: insuranceCount,
    },
    {
      id: 'closed',
      label: 'Completed',
      icon: CheckCircle2,
      badge: closedCount,
    },
    {
      id: 'hold_lost',
      label: 'Hold / Lost',
      icon: PauseCircle,
      badge: holdLostCount,
    },
  ];

  return (
    <aside className="hidden md:flex flex-col items-center w-[88px] shrink-0 bg-theme-surface border-r border-white/10 py-3.5 gap-2 select-none">
      <button
        onClick={onOpenQuickLead}
        title="New Lead (<60s)"
        className="w-11 h-11 rounded-xl flex items-center justify-center bg-theme-accent text-theme-accentText shadow-lg hover:brightness-110 transition mb-1"
      >
        <PlusCircle className="w-5 h-5 stroke-[2.25]" />
      </button>

      {navItems.map((item) => {
        const Icon = item.icon;
        const active = boardView === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setBoardView(item.id)}
            title={item.label}
            className={`relative group w-14 h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 transition ${
              active
                ? 'bg-theme-card text-theme-accent ring-1 ring-theme-accent/50 shadow-inner'
                : 'text-slate-400 hover:text-slate-200 hover:bg-theme-card/60'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="text-[9px] font-bold tracking-tight">{item.label}</span>
            {item.badge > 0 && (
              <span
                className={`absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center ${
                  active
                    ? 'bg-theme-accent text-theme-accentText'
                    : 'bg-theme-card text-slate-300 border border-white/15'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}

      {/* Neatbooks Sync Outbox Button */}
      <button
        onClick={onOpenNeatbooksSync}
        title="Neatbooks Verification Tunnel & Sync Outbox"
        className="relative group w-14 h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 text-emerald-400 hover:bg-emerald-950/40 border border-emerald-500/20 transition mt-1"
      >
        <ArrowLeftRight className="w-4 h-4" />
        <span className="text-[9px] font-bold tracking-tight">Neatbooks</span>
        {outboxCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center bg-emerald-400 text-slate-950">
            {outboxCount}
          </span>
        )}
      </button>

      {/* Bottom-Left Clickable NTB Development Signature Badge */}
      <button
        onClick={onOpenDeveloperInfo}
        title="About NTB Development & NTB Financial"
        className="mt-auto pt-2.5 border-t border-white/10 w-full flex flex-col items-center gap-1 group px-1.5 opacity-85 hover:opacity-100 transition cursor-pointer"
      >
        <div className="w-9 h-9 rounded-xl overflow-hidden bg-theme-card border border-cyan-400/25 group-hover:border-[#00D2FF] group-hover:shadow-md group-hover:shadow-cyan-500/20 transition flex items-center justify-center">
          <img
            src={'./ntb-app-icon-color.jpeg'}
            alt="NTB Development"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="text-center leading-tight">
          <span className="block text-[9px] font-extrabold tracking-wide text-slate-200 group-hover:text-[#00D2FF] transition">
            NTB
          </span>
          <span className="block text-[8px] font-bold tracking-tight text-slate-400 group-hover:text-slate-200 transition">
            Development
          </span>
        </div>
      </button>
    </aside>
  );
}
