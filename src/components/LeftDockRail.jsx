import React from 'react';
import {
  LayoutGrid,
  PauseCircle,
  ShieldAlert,
  CheckCircle2,
  PlusCircle,
} from 'lucide-react';

export default function LeftDockRail({
  boardView,
  setBoardView,
  jobs,
  branding,
  onOpenQuickLead,
  onOpenSuperAdmin,
  accentColor,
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
    <aside className="hidden md:flex flex-col items-center w-[72px] shrink-0 bg-[#0B1626] border-r border-cyan-500/15 py-4 gap-3 select-none">
      <button
        onClick={onOpenQuickLead}
        title="New Lead (<60s)"
        className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 transition mb-1"
        style={{ backgroundColor: accentColor || '#00B4D8' }}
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
            className={`relative group w-12 h-12 rounded-xl flex flex-col items-center justify-center gap-0.5 transition ${
              active
                ? 'bg-[#152742] text-[#00B4D8] ring-1 ring-[#00B4D8]/40 shadow-inner'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#0F1E33]'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="text-[9px] font-bold tracking-tight">{item.label}</span>
            {item.badge > 0 && (
              <span
                className={`absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center ${
                  active
                    ? 'bg-[#00B4D8] text-slate-950'
                    : 'bg-slate-800 text-slate-300 border border-slate-700'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}

      {/* Bottom-Left Subtle Developer Signature Badge: NTB Development */}
      <button
        onClick={onOpenSuperAdmin}
        title={`Engineered by ${branding?.developerName || 'NTB Development'} — ${
          branding?.developerTagline || 'Web & Software Engineering'
        }`}
        className="mt-auto pt-3 border-t border-slate-800/90 w-full flex flex-col items-center gap-1.5 group px-1.5 opacity-80 hover:opacity-100 transition"
      >
        <div className="w-8 h-8 rounded-lg overflow-hidden bg-[#0F1E33] border border-cyan-500/25 group-hover:border-[#00B4D8] transition shadow-sm flex items-center justify-center">
          <img
            src={branding?.developerLogoUrl || './ntb-app-icon-color.jpeg'}
            alt={branding?.developerName || 'NTB Development'}
            className="w-full h-full object-contain"
          />
        </div>
        <div className="text-center leading-none">
          <span className="block text-[8px] font-extrabold tracking-wider uppercase text-slate-400 group-hover:text-cyan-300 transition">
            NTB
          </span>
          <span className="block text-[7px] font-semibold tracking-tight text-slate-500 group-hover:text-slate-300 mt-0.5">
            DEV
          </span>
        </div>
      </button>
    </aside>
  );
}
