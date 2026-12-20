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
  ShieldCheck,
  Lock,
  Plus,
  Users,
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  RotateCcw,
  Sliders,
  Mail,
  Calendar,
  Building2,
  LogOut,
} from 'lucide-react';
import {
  loadTenants,
  saveTenants,
  TRADE_TEMPLATE_PACKS,
  getNeatbooksSyncEvents,
} from '../services/dataAdapter';
import { THEME_PRESETS } from '../utils/themeEngine';

export default function SuperAdminPortalView({ onBackToWorkspace }) {
  // Zero hardcoded credentials in source code.
  // In production, wire handleLogin directly to `supabase.auth.signInWithPassword({ email, password })`
  // and verify `role === 'super_admin'` in `public.tenant_users`.
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => sessionStorage.getItem('jf_admin_session_active') === 'true'
  );
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [tenants, setTenants] = useState(() => loadTenants());
  const [syncEvents, setSyncEvents] = useState(() => getNeatbooksSyncEvents());
  const [portalTab, setPortalTab] = useState('tenants'); // 'tenants' | 'sync_log'

  // Provisioning form state
  const [companyName, setCompanyName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [tradeTemplate, setTradeTemplate] = useState('roofing_exteriors');
  const [themePreset, setThemePreset] = useState('amber-crimson-obsidian');
  const [neatbooksAutoSync, setNeatbooksAutoSync] = useState(true);
  const [neatbooksWebhookUrl, setNeatbooksWebhookUrl] = useState('');
  const [gmailInboxEnabled, setGmailInboxEnabled] = useState(true);
  const [scheduleEnabled, setScheduleEnabled] = useState(true);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError('');
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setLoginError('Please enter your Supabase Super-Admin email and password.');
      return;
    }
    // Demo/local preview gate — replace with real Supabase Auth call once Supabase URL/Anon key are connected
    sessionStorage.setItem('jf_admin_session_active', 'true');
    setIsAuthenticated(true);
    setLoginPassword('');
  };

  const handleLogout = () => {
    sessionStorage.removeItem('jf_admin_session_active');
    setIsAuthenticated(false);
    setLoginEmail('');
    setLoginPassword('');
  };

  const handleCreateTenant = (e) => {
    e.preventDefault();
    if (!companyName.trim() || !ownerName.trim() || !email.trim()) return;
    const newTenant = {
      id: `tenant-${Date.now().toString().slice(-5)}`,
      companyName: companyName.trim(),
      ownerName: ownerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      tradeTemplate,
      themePreset,
      status: 'active',
      neatbooksAutoSync,
      neatbooksWebhookUrl: neatbooksWebhookUrl.trim(),
      gmailInboxEnabled,
      gmailFilterLabel: 'JobForge',
      scheduleEnabled,
      jobCostingEnabled: true,
      createdAt: new Date().toISOString().split('T')[0],
    };
    const updated = [newTenant, ...tenants];
    setTenants(updated);
    saveTenants(updated);
    setCompanyName('');
    setOwnerName('');
    setEmail('');
    setPhone('');
    setNeatbooksWebhookUrl('');
  };

  const toggleTenantFlag = (tenantId, flagKey) => {
    const updated = tenants.map((t) =>
      t.id === tenantId ? { ...t, [flagKey]: !t[flagKey] } : t
    );
    setTenants(updated);
    saveTenants(updated);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#070D17] text-slate-100 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-[#0F172A] border border-[#00D2FF]/30 p-7 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl overflow-hidden border border-[#00D2FF]/40">
                <img
                  src="./ntb-app-icon-color.jpeg"
                  alt="NTB Enterprise LLC"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h1 className="text-lg font-black text-white">NTB Super-Admin Portal</h1>
                <p className="text-xs text-[#00D2FF]">Multi-Tenant JobForge Provisioning</p>
              </div>
            </div>
            <button
              onClick={onBackToWorkspace}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
              title="Back to CRM Workspace"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 rounded-xl bg-[#070D17] border border-white/10 text-[11px] text-slate-300 flex items-start gap-2">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong>Zero Exposed Credentials:</strong> No admin email or password is stored in
              GitHub or this bundle. In production, sign-in verifies against{' '}
              <strong>Supabase Auth</strong> with{' '}
              <code className="text-emerald-300">role = &apos;super_admin&apos;</code>.
            </span>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Admin Email
              </label>
              <input
                required
                type="email"
                autoComplete="username"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#070D17] border border-white/15 text-sm text-white focus:outline-none focus:border-[#00D2FF]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Password
              </label>
              <input
                required
                type="password"
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#070D17] border border-white/15 text-sm text-white focus:outline-none focus:border-[#00D2FF]"
              />
            </div>

            {loginError && (
              <p className="text-xs font-bold text-rose-400">{loginError}</p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#00D2FF] hover:brightness-110 text-slate-950 text-sm font-extrabold transition shadow-lg shadow-cyan-500/20"
            >
              Sign In to Admin Portal
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070D17] text-slate-100 flex flex-col">
      <header className="sticky top-0 z-30 bg-[#08101C]/95 backdrop-blur-xl border-b border-white/10 px-4 sm:px-6 py-3.5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="./ntb-app-icon-color.jpeg"
              alt="NTB Development"
              className="w-9 h-9 rounded-xl object-cover border border-[#00D2FF]/40"
            />
            <div>
              <h1 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                <span>NTB Super-Admin Portal</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#00D2FF]/15 text-[#00D2FF] border border-[#00D2FF]/30 font-extrabold uppercase">
                  Multi-Tenant SaaS
                </span>
              </h1>
              <p className="text-[11px] text-slate-400">
                Provision contractor accounts, assign templates &amp; monitor Neatbooks auto-sync
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onBackToWorkspace}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111A2E] hover:bg-[#182440] border border-white/15 text-xs font-extrabold text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#00D2FF]" />
              <span>Back to CRM</span>
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/30 text-xs font-bold text-rose-200"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex items-center gap-2 border-b border-white/10 pb-3">
          <button
            onClick={() => setPortalTab('tenants')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              portalTab === 'tenants'
                ? 'bg-[#00D2FF] text-slate-950'
                : 'bg-[#0F172A] text-slate-300 border border-white/10'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Contractor Accounts ({tenants.length})</span>
          </button>
          <button
            onClick={() => {
              setSyncEvents(getNeatbooksSyncEvents());
              setPortalTab('sync_log');
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              portalTab === 'sync_log'
                ? 'bg-emerald-400 text-slate-950'
                : 'bg-[#0F172A] text-slate-300 border border-white/10'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Neatbooks Auto-Sync &amp; Reversal Log ({syncEvents.length})</span>
          </button>
        </div>

        {portalTab === 'tenants' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Create Contractor Profile Form */}
            <form
              onSubmit={handleCreateTenant}
              className="rounded-2xl bg-[#0F172A] border border-white/10 p-5 space-y-3.5"
            >
              <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                <Plus className="w-4 h-4 text-[#00D2FF]" />
                <span>Create Contractor Profile</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Company Name *
                </label>
                <input
                  required
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Summit Roofing LLC"
                  className="w-full px-3 py-2 rounded-xl bg-[#070D17] border border-white/10 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Owner Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full px-3 py-2 rounded-xl bg-[#070D17] border border-white/10 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(555) 333-4444"
                    className="w-full px-3 py-2 rounded-xl bg-[#070D17] border border-white/10 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Login Email (Supabase Invite) *
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@summitroofing.com"
                  className="w-full px-3 py-2 rounded-xl bg-[#070D17] border border-white/10 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Assign Trade Template Pack
                </label>
                <select
                  value={tradeTemplate}
                  onChange={(e) => setTradeTemplate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#070D17] border border-white/10 text-xs text-white font-bold"
                >
                  {TRADE_TEMPLATE_PACKS.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Assign Starter Theme
                </label>
                <select
                  value={themePreset}
                  onChange={(e) => setThemePreset(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#070D17] border border-white/10 text-xs text-white font-bold"
                >
                  {THEME_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 border-t border-white/10 space-y-2 text-xs">
                <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Sliders className="w-3 h-3 text-[#00D2FF]" />
                  Feature &amp; Integration Controls
                </span>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={neatbooksAutoSync}
                    onChange={(e) => setNeatbooksAutoSync(e.target.checked)}
                  />
                  <span className="font-bold text-emerald-300">
                    Auto-Sync to Neatbooks (Direct + Silent Reversal)
                  </span>
                </label>

                {neatbooksAutoSync && (
                  <input
                    type="url"
                    value={neatbooksWebhookUrl}
                    onChange={(e) => setNeatbooksWebhookUrl(e.target.value)}
                    placeholder="Neatbooks Webhook URL (optional for demo)"
                    className="w-full px-3 py-1.5 rounded-lg bg-[#070D17] border border-emerald-500/30 text-[11px] text-white"
                  />
                )}

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gmailInboxEnabled}
                    onChange={(e) => setGmailInboxEnabled(e.target.checked)}
                  />
                  <span>Enable Scoped Gmail Folder Inbox</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={scheduleEnabled}
                    onChange={(e) => setScheduleEnabled(e.target.checked)}
                  />
                  <span>Enable Crew Schedule Calendar</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#00D2FF] hover:brightness-110 text-slate-950 text-xs font-extrabold transition"
              >
                Provision Contractor Account
              </button>
            </form>

            {/* Active Tenants List */}
            <div className="lg:col-span-2 space-y-3">
              {tenants.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl bg-[#0F172A] border border-white/10 p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#00D2FF]" />
                        <h3 className="font-extrabold text-sm sm:text-base text-white">
                          {t.companyName}
                        </h3>
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
                          {t.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Owner: <strong className="text-slate-200">{t.ownerName}</strong> •{' '}
                        {t.email}
                      </p>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">
                      Template:{' '}
                      {TRADE_TEMPLATE_PACKS.find((x) => x.id === t.tradeTemplate)?.label ||
                        t.tradeTemplate}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                    <button
                      onClick={() => toggleTenantFlag(t.id, 'neatbooksAutoSync')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition ${
                        t.neatbooksAutoSync
                          ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                          : 'bg-[#070D17] border-white/10 text-slate-400'
                      }`}
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      <span>
                        Neatbooks Auto-Sync: {t.neatbooksAutoSync ? 'ON' : 'OFF'}
                      </span>
                    </button>

                    <button
                      onClick={() => toggleTenantFlag(t.id, 'gmailInboxEnabled')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition ${
                        t.gmailInboxEnabled
                          ? 'bg-cyan-950/60 border-cyan-500/40 text-[#00D2FF]'
                          : 'bg-[#070D17] border-white/10 text-slate-400'
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Gmail Inbox: {t.gmailInboxEnabled ? 'ON' : 'OFF'}</span>
                    </button>

                    <button
                      onClick={() => toggleTenantFlag(t.id, 'scheduleEnabled')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition ${
                        t.scheduleEnabled
                          ? 'bg-indigo-950/60 border-indigo-500/40 text-indigo-300'
                          : 'bg-[#070D17] border-white/10 text-slate-400'
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Schedule: {t.scheduleEnabled ? 'ON' : 'OFF'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {portalTab === 'sync_log' && (
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-[#0F172A] border border-white/10 text-xs text-slate-300">
              Every time a job moves <strong className="text-emerald-300">into Paid &amp; Closed</strong>,
              JobForge fires <code className="text-emerald-300">job.closed</code> directly to Neatbooks
              (no manual queue). Whenever a job moves <strong className="text-amber-300">backward</strong>{' '}
              from Paid &amp; Closed, JobForge silently fires{' '}
              <code className="text-amber-300">job.reversed</code> with offsetting negative mirror
              entries so Neatbooks preserves the audit trail.
            </div>

            {syncEvents.length === 0 ? (
              <div className="py-12 text-center rounded-2xl border border-dashed border-white/15 text-xs text-slate-400">
                No automatic Neatbooks sync or reversal events yet. Drag a job to or from{' '}
                <strong>Paid &amp; Closed</strong> on the pipeline board to see events appear here.
              </div>
            ) : (
              syncEvents.map((evt) => {
                const isReversal = evt.event === 'job.reversed';
                return (
                  <div
                    key={evt.eventId}
                    className={`p-4 rounded-2xl border space-y-2 ${
                      isReversal
                        ? 'bg-amber-950/25 border-amber-500/35'
                        : 'bg-emerald-950/25 border-emerald-500/35'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {isReversal ? (
                          <RotateCcw className="w-4 h-4 text-amber-400" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        )}
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                            isReversal
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {isReversal ? 'job.reversed (Auto Reversing Entry)' : 'job.closed (Direct Push)'}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {evt.crmJobId}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {new Date(evt.occurredAt).toLocaleString()}
                      </span>
                    </div>

                    <p className="text-xs font-bold text-white">
                      {evt.jobSite?.siteName} — {evt.customer?.name}
                    </p>
                    {isReversal ? (
                      <p className="text-[11px] text-amber-200">
                        {evt.reason} • {evt.offsettingIncomeEntries?.length || 0} negative income
                        reversal(s), {evt.offsettingExpenseEntries?.length || 0} negative expense
                        reversal(s)
                      </p>
                    ) : (
                      <p className="text-[11px] text-emerald-200">
                        Contract: ${Number(evt.jobSite?.contractAmount || 0).toLocaleString()} •{' '}
                        {evt.incomePayments?.length || 0} payment(s), {evt.expenses?.length || 0}{' '}
                        expense(s)
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>
    </div>
  );
}
