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
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Phone,
  Camera,
  Receipt,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import SignaturePad from './SignaturePad';
import { calculateJobFinancials } from '../services/dataAdapter';

export default function CustomerPortalView({
  job,
  customer,
  property,
  template,
  branding,
  onUpdateJob,
  onBackToWorkspace,
}) {
  const [signerName, setSignerName] = useState(customer?.name || '');
  const [sigDataUrl, setSigDataUrl] = useState(job?.estimate?.signatureDataUrl || '');

  if (!job) return null;

  const est = job.estimate || {};
  const fin = calculateJobFinancials(job);
  const sharedPhotos = (job.photos || []).filter((p) => p.shareWithHomeowner);
  const depositDollar = Math.round(fin.contractTotal * (Number(est.depositPct || 0) / 100));

  const handleSign = (e) => {
    e.preventDefault();
    if (!signerName.trim()) return;
    onUpdateJob(job.id, {
      estimate: {
        ...est,
        signed: true,
        signedBy: signerName.trim(),
        signedAt: new Date().toISOString().split('T')[0],
        signatureDataUrl: sigDataUrl,
      },
      ...(job.stage === 'Estimate Sent' || job.stage === 'Estimate Needed'
        ? { stage: 'Approved' }
        : {}),
    });
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 py-3 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {branding.logoDataUrl ? (
              <img
                src={branding.logoDataUrl}
                alt={branding.companyName}
                className="h-9 w-9 object-contain"
              />
            ) : (
              <div
                className="h-9 w-9 rounded-xl flex items-center justify-center font-black text-white text-sm"
                style={{
                  background: `linear-gradient(135deg, ${branding.accentColor}, ${branding.secondaryColor})`,
                }}
              >
                {branding.logoText}
              </div>
            )}
            <div>
              <h1 className="font-black text-sm sm:text-base text-slate-900">
                {branding.companyName} — Homeowner Portal
              </h1>
              <p className="text-[11px] text-slate-500">
                Project #{job.id.toUpperCase()} • {property?.address}
              </p>
            </div>
          </div>

          <button
            onClick={onBackToWorkspace}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exit Preview</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-6">
        {/* Status Banner */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold uppercase">
              <ShieldCheck className="w-3 h-3" />
              Status: {job.stage}
            </span>
            <h2 className="text-xl font-black text-slate-900 mt-1">{job.title}</h2>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5" />
              {property?.address}
            </p>
          </div>
          <a
            href={`tel:${branding.phone}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold text-white shadow-sm"
            style={{ backgroundColor: branding.accentColor }}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call {branding.companyName}</span>
          </a>
        </div>

        {/* Proposal & Package Selection */}
        <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-sm font-black text-slate-900">
            <FileText className="w-4 h-4" style={{ color: branding.accentColor }} />
            <span>Your Project Proposal &amp; Terms</span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl">
            {template?.scope}
          </p>

          <div className="divide-y divide-slate-100 border-t border-b border-slate-200">
            {(est.items || []).map((item) => (
              <div key={item.id} className="py-2.5 flex justify-between text-xs sm:text-sm">
                <span className="font-semibold text-slate-800">{item.description}</span>
                <span className="font-extrabold text-slate-900">
                  ${Number(item.sellingPrice).toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          {est.hasUpgradeOption && !est.signed && (
            <div className="space-y-2">
              <p className="text-[11px] font-extrabold uppercase text-slate-500">
                Choose Your Package Option:
              </p>
              <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 cursor-pointer text-xs sm:text-sm">
                <span className="flex items-center gap-2 font-bold">
                  <input
                    type="radio"
                    checked={est.selectedOption !== 'upgrade'}
                    onChange={() =>
                      onUpdateJob(job.id, {
                        estimate: { ...est, selectedOption: 'standard' },
                      })
                    }
                  />
                  Standard Package
                </span>
                <span className="font-extrabold">${fin.baseSelling.toLocaleString()}</span>
              </label>
              <label className="flex items-center justify-between p-3 rounded-xl border border-amber-300 bg-amber-50/50 cursor-pointer text-xs sm:text-sm">
                <span className="flex items-center gap-2 font-bold">
                  <input
                    type="radio"
                    checked={est.selectedOption === 'upgrade'}
                    onChange={() =>
                      onUpdateJob(job.id, {
                        estimate: { ...est, selectedOption: 'upgrade' },
                      })
                    }
                  />
                  {est.upgradeLabel || 'Premium Upgrade'}
                </span>
                <span className="font-extrabold">
                  +${Number(est.upgradePriceDelta || 0).toLocaleString()}
                </span>
              </label>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-xs text-slate-500">
              Schedule: <strong>{est.depositPct}% Deposit</strong> ($
              {depositDollar.toLocaleString()}) upon signing • Balance on completion
            </span>
            <span className="text-xl font-black text-slate-900">
              Total: ${fin.contractTotal.toLocaleString()}
            </span>
          </div>

          {est.signed ? (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-emerald-900">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                <div>
                  <p className="text-sm font-extrabold">
                    Approved &amp; Signed by {est.signedBy}
                  </p>
                  <p className="text-xs text-emerald-700">Date: {est.signedAt}</p>
                </div>
              </div>
              {est.signatureDataUrl && (
                <img
                  src={est.signatureDataUrl}
                  alt="Signature"
                  className="h-14 bg-white px-3 py-1 rounded-lg border border-emerald-200 object-contain"
                />
              )}
            </div>
          ) : (
            <form
              onSubmit={handleSign}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-300 space-y-3"
            >
              <SignaturePad onChange={setSigDataUrl} existingDataUrl={sigDataUrl} />
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  required
                  type="text"
                  value={signerName}
                  onChange={(e) => setSignerName(e.target.value)}
                  placeholder="Type your full legal name..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-extrabold text-white shadow-md"
                  style={{ backgroundColor: branding.accentColor }}
                >
                  Approve &amp; Sign Proposal
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Shared Project Photos */}
        <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-sm font-black text-slate-900">
            <Camera className="w-4 h-4" style={{ color: branding.accentColor }} />
            <span>Project Photos ({sharedPhotos.length})</span>
          </div>
          {sharedPhotos.length === 0 ? (
            <p className="text-xs text-slate-500">Photos will appear here as our crew documents your project.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {sharedPhotos.map((p) => (
                <div key={p.id} className="rounded-xl overflow-hidden border border-slate-200">
                  <img src={p.url} alt={p.caption} className="w-full h-44 object-cover" />
                  <div className="p-2.5 bg-slate-50 text-xs">
                    <span className="font-extrabold uppercase text-[10px] text-slate-500">
                      {p.phase}
                    </span>
                    <p className="font-semibold text-slate-800">{p.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Payments & Balance */}
        <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-black text-slate-900">
              <Receipt className="w-4 h-4 text-emerald-600" />
              Payment Receipts &amp; Balance
            </span>
            <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-slate-100 text-slate-800">
              Balance Due: ${fin.balanceDue.toLocaleString()}
            </span>
          </div>
          {(job.payments || []).length === 0 ? (
            <p className="text-xs text-slate-500">No payments recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {job.payments.map((pay) => (
                <div
                  key={pay.id}
                  className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex justify-between text-xs"
                >
                  <span className="font-bold text-emerald-900">
                    {pay.method}
                    {pay.checkNumber ? ` (#${pay.checkNumber})` : ''} — {pay.date}
                  </span>
                  <span className="font-black text-emerald-800">
                    ${Number(pay.amount).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
