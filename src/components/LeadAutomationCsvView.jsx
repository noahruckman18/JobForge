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
import { Upload, Globe, BellRing, CheckCircle2, Copy, Check, MessageSquare } from 'lucide-react';
import { parseJobsCsv } from '../services/dataAdapter';

export default function LeadAutomationCsvView({
  jobs = [],
  customers = [],
  branding,
  onImportCsvRows,
}) {
  const [copied, setCopied] = useState(false);
  const [importCount, setImportCount] = useState(null);
  const [webhookUrl, setWebhookUrl] = useState('https://api.jobforge.app/webhooks/web-lead');

  const todayStr = new Date().toISOString().split('T')[0];
  const unsignedQuotes = jobs.filter((j) => !j.holdStatus && j.stage === 'Estimate Sent' && !j.estimate?.signed);
  const upcomingVisits = jobs.filter((j) => !j.holdStatus && j.stage === 'Visit Scheduled' && j.nextActionDue >= todayStr);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseJobsCsv(String(reader.result || ''));
      if (parsed.length > 0 && onImportCsvRows) {
        onImportCsvRows(parsed);
        setImportCount(parsed.length);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex-1 min-w-0 overflow-y-auto bg-theme-bg p-4 sm:p-6 pb-20 md:pb-6 space-y-6">
      <div>
        <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
          <BellRing className="w-5 h-5 text-theme-accent" />
          <span>Phase 2C — Automations, Web Lead Sync &amp; CSV Importer</span>
        </h2>
        <p className="text-xs text-slate-400">
          Auto-import website form leads, send automated reminders for unsigned quotes &amp; upcoming visits, and bulk-import historical jobs via CSV.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Web Lead Sync */}
        <div className="rounded-2xl bg-theme-surface border border-white/10 p-5 space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-[#00D2FF]" />
            <span>Website Form Auto-Import Webhook</span>
          </h3>
          <p className="text-xs text-slate-400">
            Point any Jotform, Webflow, WordPress, or custom HTML estimate form at this endpoint to auto-create leads inside your <strong>New Lead</strong> column.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-xs font-mono text-white"
            />
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(webhookUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="px-3.5 py-2 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold inline-flex items-center gap-1"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* CSV Spreadsheet Importer */}
        <div className="rounded-2xl bg-theme-surface border border-white/10 p-5 space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
            <Upload className="w-4 h-4 text-emerald-400" />
            <span>Historical Jobs CSV Spreadsheet Importer</span>
          </h3>
          <p className="text-xs text-slate-400">
            Upload a CSV with columns like <code>Customer, Phone, Address, Job Title, Stage, Value, Due Date</code>.
          </p>
          <label className="w-full py-4 rounded-xl border-2 border-dashed border-emerald-500/40 bg-emerald-950/15 hover:bg-emerald-950/30 text-xs font-extrabold text-emerald-300 flex items-center justify-center gap-2 cursor-pointer transition">
            <Upload className="w-4 h-4" />
            <span>Choose CSV File to Import</span>
            <input type="file" accept=".csv,text/csv" onChange={handleFile} className="hidden" />
          </label>
          {importCount !== null && (
            <p className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              Imported {importCount} historical job(s) into your pipeline!
            </p>
          )}
        </div>
      </div>

      {/* Automated Reminders Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-theme-surface border border-amber-500/25 p-5 space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            Unsigned Quote Reminders ({unsignedQuotes.length})
          </h3>
          {unsignedQuotes.length === 0 ? (
            <p className="text-xs text-slate-400">All sent quotes are signed!</p>
          ) : (
            unsignedQuotes.map((j) => {
              const c = customers.find((x) => x.id === j.customerId);
              return (
                <div key={j.id} className="p-3 rounded-xl bg-theme-card border border-white/10 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold text-white">{c?.name} — {j.title}</p>
                    <p className="text-[11px] text-slate-400">Sent &amp; awaiting e-signature</p>
                  </div>
                  <a
                    href={`sms:${c?.phone || ''}?body=${encodeURIComponent(`Hi ${c?.name?.split(' ')[0] || 'there'}, just a friendly reminder from ${branding.companyName} that your proposal for ${j.title} is ready to sign whenever you're set!`)}`}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-extrabold inline-flex items-center gap-1"
                  >
                    <MessageSquare className="w-3 h-3" />
                    Send
                  </a>
                </div>
              );
            })
          )}
        </div>

        <div className="rounded-2xl bg-theme-surface border border-[#00D2FF]/25 p-5 space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#00D2FF]">
            Upcoming Visit Reminders ({upcomingVisits.length})
          </h3>
          {upcomingVisits.length === 0 ? (
            <p className="text-xs text-slate-400">No upcoming visits queued.</p>
          ) : (
            upcomingVisits.map((j) => {
              const c = customers.find((x) => x.id === j.customerId);
              return (
                <div key={j.id} className="p-3 rounded-xl bg-theme-card border border-white/10 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold text-white">{c?.name} — {j.title}</p>
                    <p className="text-[11px] text-slate-400">Scheduled: {j.nextActionDue}</p>
                  </div>
                  <a
                    href={`sms:${c?.phone || ''}?body=${encodeURIComponent(`Hi ${c?.name?.split(' ')[0] || 'there'}, confirming your upcoming inspection with ${branding.companyName} on ${j.nextActionDue}. Reply if you need to reschedule!`)}`}
                    className="px-3 py-1.5 rounded-lg bg-[#00D2FF] text-slate-950 font-extrabold inline-flex items-center gap-1"
                  >
                    <MessageSquare className="w-3 h-3" />
                    Confirm
                  </a>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
