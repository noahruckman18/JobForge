import React from 'react';
import { Search, Plus, Download, ShieldCheck, RotateCcw, Wifi, WifiOff } from 'lucide-react';

export default function HeaderBar({
  branding,
  searchQuery,
  setSearchQuery,
  onOpenQuickLead,
  onOpenSuperAdmin,
  onExportBackup,
  onResetDemo,
  isOnline,
}) {
  return (
    <header
      className="sticky top-0 z-30 text-white shadow-md"
      style={{ backgroundColor: branding.primaryColor || '#0f172a' }}
    >
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {branding.logoDataUrl ? (
            <img
              src={branding.logoDataUrl}
              alt={branding.companyName}
              className="h-10 w-10 rounded-lg object-contain bg-white p-1"
            />
          ) : (
            <div
              className="h-10 w-10 rounded-lg flex items-center justify-center font-black text-lg tracking-tight text-white shadow-inner"
              style={{ backgroundColor: branding.accentColor || '#ea580c' }}
            >
              {branding.logoText || 'VE'}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-base sm:text-lg leading-tight tracking-tight">
                {branding.companyName}
              </h1>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${
                  isOnline
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                {isOnline ? 'Synced' : 'Offline Cache'}
              </span>
            </div>
            <p className="text-xs text-slate-300 hidden sm:block">
              Owner Command Center • {branding.ownerName}
            </p>
          </div>
        </div>

        <div className="order-3 md:order-2 w-full md:w-96 lg:w-[440px] relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search customer, phone, or street address..."
            className="w-full pl-9 pr-8 py-2 rounded-lg bg-white/10 border border-white/15 text-sm text-white placeholder-slate-300 focus:outline-none focus:bg-white/15 focus:border-white/40 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-300 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        <div className="order-2 md:order-3 flex items-center gap-2">
          <button
            onClick={onOpenQuickLead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold text-sm text-white shadow-sm hover:opacity-95 active:scale-[0.99] transition"
            style={{ backgroundColor: branding.accentColor || '#ea580c' }}
          >
            <Plus className="w-4 h-4" />
            <span>Quick Lead</span>
          </button>

          <button
            onClick={onExportBackup}
            title="Export JSON Backup"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 transition"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            onClick={onResetDemo}
            title="Reset Sample Data"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 transition hidden sm:inline-flex"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenSuperAdmin}
            title="White-Label & Template Settings"
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-slate-200 transition"
          >
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Admin</span>
          </button>
        </div>
      </div>
    </header>
  );
}
