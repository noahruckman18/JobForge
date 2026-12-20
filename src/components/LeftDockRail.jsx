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
import React from 'react';
import { FEATURES } from '../config/features';
import {
  LayoutGrid,
  Mail,
  Calendar,
  BarChart3,
  PauseCircle,
  ShieldAlert,
  CheckCircle2,
  PlusCircle,
  UserCog,
  HardHat,
  Settings,
  Users,
  BellRing,
} from 'lucide-react';

export default function LeftDockRail({
  boardView,
  setBoardView,
  jobs,
  unreadEmailCount,
  onOpenQuickLead,
  onOpenSettings,
  onOpenCrewView,
  onOpenAdminPortal,
  onOpenDeveloperInfo,
}) {
  const activeCount = jobs.filter((j) => !j.holdStatus && j.stage !== 'Paid & Closed').length;
  const holdLostCount = jobs.filter((j) => Boolean(j.holdStatus)).length;
  const insuranceCount = jobs.filter((j) => j.isInsurance && !j.holdStatus).length;
  const closedCount = jobs.filter((j) => j.stage === 'Paid & Closed').length;

  const navItems = [
    { id: 'pipeline', label: 'Pipeline', icon: LayoutGrid, badge: activeCount, enabled: true },
    { id: 'customers', label: 'Customers', icon: Users, badge: 0, enabled: true },
    { id: 'inbox', label: 'Inbox', icon: Mail, badge: unreadEmailCount, enabled: FEATURES.addon_officeEmail },
    { id: 'schedule', label: 'Schedule', icon: Calendar, badge: 0, enabled: FEATURES.phase2B_subsAndMatrix },
    { id: 'analytics', label: 'Reports', icon: BarChart3, badge: 0, enabled: FEATURES.addon_executiveInsights },
    { id: 'subcontractors', label: 'Subs', icon: HardHat, badge: 0, enabled: FEATURES.phase2B_subsAndMatrix },
    { id: 'automations', label: 'Import', icon: BellRing, badge: 0, enabled: FEATURES.phase2C_webSyncAndCsv },
    { id: 'insurance', label: 'Insurance', icon: ShieldAlert, badge: insuranceCount, enabled: true },
    { id: 'closed', label: 'Closed', icon: CheckCircle2, badge: closedCount, enabled: true },
    { id: 'hold_lost', label: 'Hold', icon: PauseCircle, badge: holdLostCount, enabled: true },
  ].filter((item) => item.enabled);

  return (
    <>
      {/* Desktop Left Dock Rail */}
      <aside data-tour="left-rail" className="hidden md:flex flex-col items-center w-[88px] shrink-0 bg-theme-surface border-r border-white/10 py-3 gap-1.5 select-none">
        <button
          onClick={onOpenQuickLead}
          title="New Lead (<60s)"
          className="w-10 h-10 rounded-xl flex items-center justify-center bg-theme-accent text-theme-accentText shadow-lg hover:brightness-110 transition mb-1"
        >
          <PlusCircle className="w-5 h-5 stroke-[2.25]" />
        </button>

        {navItems.map((item) => {
          const Icon = item.icon;
          const active = boardView === item.id;
          return (
            <button
              key={item.id}
              data-tour={`nav-${item.id}`}
              onClick={() => setBoardView(item.id)}
              title={item.label}
              className={`relative group w-16 h-10 rounded-xl flex flex-col items-center justify-center gap-0.5 transition ${
                active
                  ? 'bg-theme-card text-theme-accent ring-1 ring-theme-accent/50 shadow-inner'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-theme-card/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[8.5px] font-bold tracking-tight">{item.label}</span>
              {item.badge > 0 && (
                <span
                  className={`absolute -top-1 -right-1 min-w-[15px] h-3.5 px-1 rounded-full text-[8.5px] font-extrabold flex items-center justify-center ${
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

        {/* Crew Field View Button */}
        {FEATURES.addon_fieldStormPro && (
        <button
          onClick={onOpenCrewView}
          data-tour="nav-crew" title="Crew Field View (No pricing or margins shown)"
          className="w-16 h-10 rounded-xl flex flex-col items-center justify-center gap-0.5 text-amber-300 hover:bg-amber-950/30 border border-amber-500/20 transition mt-0.5"
        >
          <HardHat className="w-4 h-4" />
          <span className="text-[8.5px] font-bold tracking-tight">Crew View</span>
        </button>
        )}

        {/* Dedicated Settings Button (Contractor's Brand, Templates, Gmail) */}
        <button
          onClick={onOpenSettings}
          data-tour="nav-settings" title="Workspace Settings (Brand, Templates & Gmail)"
          className="w-16 h-10 rounded-xl flex flex-col items-center justify-center gap-0.5 text-slate-200 hover:text-theme-accent hover:bg-theme-card border border-white/10 transition mt-0.5"
        >
          <Settings className="w-4 h-4" />
          <span className="text-[8.5px] font-bold tracking-tight">Settings</span>
        </button>

        {/* NTB Super-Admin Portal Button */}
        <button
          onClick={onOpenAdminPortal}
          title="NTB Admin Portal (Multi-Tenant Provisioning & Auto-Sync)"
          className="w-16 h-10 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[#00D2FF] hover:bg-cyan-950/40 border border-[#00D2FF]/25 transition"
        >
          <UserCog className="w-4 h-4" />
          <span className="text-[8.5px] font-bold tracking-tight">NTB Admin</span>
        </button>

        {/* Bottom-Left Clickable NTB Development Signature Badge */}
        <button
          onClick={onOpenDeveloperInfo}
          title="About NTB Development & NTB Financial"
          className="mt-auto pt-2 border-t border-white/10 w-full flex flex-col items-center gap-1 group px-1.5 opacity-85 hover:opacity-100 transition cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl overflow-hidden bg-theme-card border border-cyan-400/25 group-hover:border-[#00D2FF] transition flex items-center justify-center">
            <img
              src={'./ntb-app-icon-color.jpeg'}
              alt="NTB Development"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="text-[8px] font-extrabold text-slate-300 group-hover:text-[#00D2FF]">
            NTB Dev
          </span>
        </button>
      </aside>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav data-tour="mobile-bottom-nav" className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-theme-surface/95 backdrop-blur-xl border-t border-white/10 px-2 py-1.5 flex items-center justify-around">
        {[
          { id: 'pipeline', label: 'Pipeline', icon: LayoutGrid, action: () => setBoardView('pipeline'), enabled: true },
          { id: 'inbox', label: 'Inbox', icon: Mail, badge: unreadEmailCount, action: () => setBoardView('inbox'), enabled: FEATURES.addon_officeEmail },
          { id: 'schedule', label: 'Schedule', icon: Calendar, action: () => setBoardView('schedule'), enabled: FEATURES.phase2B_subsAndMatrix },
          { id: 'analytics', label: 'Reports', icon: BarChart3, action: () => setBoardView('analytics'), enabled: FEATURES.addon_executiveInsights },
          { id: 'settings', label: 'Settings', icon: Settings, action: onOpenSettings, enabled: true },
        ].filter((i) => i.enabled).map((item) => {
          const Icon = item.icon;
          const active = boardView === item.id;
          return (
            <button
              key={item.id}
              data-tour={`mobile-nav-${item.id}`}
              onClick={item.action}
              className={`relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-bold transition ${
                active ? 'text-theme-accent bg-theme-card' : 'text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
              {item.badge > 0 && (
                <span className="absolute -top-0.5 right-1 min-w-[14px] h-3.5 px-1 rounded-full text-[8px] font-extrabold flex items-center justify-center bg-theme-accent text-theme-accentText">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
