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
  MapPin,
  Camera,
  CheckCircle2,
  Circle,
  Users,
  Calendar,
  ArrowLeft,
  Shield,
} from 'lucide-react';
import { CREW_OPTIONS, PHOTO_CHECKLIST_ITEMS, SAFETY_CHECKLIST_ITEMS } from '../data/seedData';

export default function CrewFieldView({
  jobs,
  properties,
  branding,
  onUpdateJob,
  onExitCrewMode,
}) {
  const [selectedCrew, setSelectedCrew] = useState(CREW_OPTIONS[1]);
  const [lang, setLang] = useState('en');
  const assignedJobs = jobs.filter(
    (j) =>
      !j.holdStatus &&
      j.stage !== 'Paid & Closed' &&
      (selectedCrew === 'All Crews' || j.assignedCrew === selectedCrew)
  );

  const handlePhotoUpload = (job, checklistId, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const photoObj = {
        id: `p-${Date.now()}`,
        phase: 'during',
        checklistId,
        caption: `Field crew upload — ${checklistId}`,
        url: reader.result,
        shareWithHomeowner: true,
        synced: true,
      };
      onUpdateJob(job.id, { photos: [...(job.photos || []), photoObj] });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen bg-theme-bg text-slate-100 flex flex-col">
      <header className="sticky top-0 z-20 bg-theme-surface border-b border-white/10 px-4 py-3">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-theme-card border border-theme-accent/40 flex items-center justify-center text-theme-accent">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h1 className="font-extrabold text-sm sm:text-base text-white">
                {branding.companyName} — Crew Field View
              </h1>
              <p className="text-[11px] text-slate-400">
                Pricing, profits &amp; billing hidden • Field specs, maps &amp; photos only
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'en' ? 'es' : 'en'))}
              className="px-2.5 py-1.5 rounded-xl bg-theme-card border border-white/15 text-xs font-extrabold text-[#00D2FF]"
            >
              {lang === 'en' ? 'ES' : 'EN'}
            </button>
            <select
              value={selectedCrew}
              onChange={(e) => setSelectedCrew(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-theme-card border border-white/15 text-xs font-bold text-white"
            >
              <option value="All Crews">All Crews</option>
              {CREW_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <button
              onClick={onExitCrewMode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === 'es' ? 'Vista Dueño' : 'Owner View'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-4">
        {assignedJobs.length === 0 ? (
          <div className="p-10 text-center rounded-2xl bg-theme-surface border border-white/10 text-xs text-slate-400">
            No active jobs assigned to {selectedCrew}.
          </div>
        ) : (
          assignedJobs.map((job) => {
            const prop = properties.find((p) => p.id === job.propertyId);
            return (
              <div
                key={job.id}
                className="rounded-2xl bg-theme-surface border border-white/10 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-theme-card text-theme-accent border border-white/10">
                      <Calendar className="w-3 h-3" />
                      {job.scheduledDate || 'TBD'} • {job.assignedCrew}
                    </span>
                    <h2 className="text-base sm:text-lg font-extrabold text-white mt-1">
                      {job.title}
                    </h2>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {prop?.address} ({prop?.roofSquares} • {prop?.roofPitch})
                    </p>
                  </div>

                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(prop?.address || '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{lang === 'es' ? 'Navegar' : 'Navigate'}</span>
                  </a>
                </div>

                {job.measurements && (
                  <p className="text-xs text-slate-300 bg-theme-card p-3 rounded-xl border border-white/5">
                    <strong className="text-white">Field Specs:</strong> {job.measurements}
                  </p>
                )}

                {/* Job-Site Safety & Pre-Start Checklist (OSHA-Friendly) */}
                <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                      {lang === 'es' ? 'Lista de Seguridad Pre-Inicio (OSHA)' : 'Pre-Start Safety Checklist (OSHA-Friendly)'}
                    </span>
                    {job.safetySignedAt && (
                      <span className="text-[10px] font-bold text-emerald-300">
                        Signed off: {job.safetySignedAt}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {SAFETY_CHECKLIST_ITEMS.map((sItem) => {
                      const checked = Boolean(job.safetyChecks?.[sItem.id]);
                      return (
                        <label
                          key={sItem.id}
                          className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const nextChecks = {
                                ...(job.safetyChecks || {}),
                                [sItem.id]: !checked,
                              };
                              onUpdateJob(job.id, { safetyChecks: nextChecks });
                            }}
                          />
                          <span className={checked ? 'line-through text-slate-400' : ''}>
                            {sItem.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateJob(job.id, {
                        safetySignedAt: new Date().toLocaleString([], {
                          month: 'short',
                          day: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        }),
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-extrabold"
                  >
                    {lang === 'es' ? 'Firmar Seguridad' : 'Sign Off Safety Check'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PHOTO_CHECKLIST_ITEMS.map((item) => {
                    const count = (job.photos || []).filter(
                      (p) => p.checklistId === item.id
                    ).length;
                    return (
                      <label
                        key={item.id}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs cursor-pointer transition ${
                          count > 0
                            ? 'bg-emerald-950/40 border-emerald-500/35 text-emerald-200'
                            : 'bg-theme-card border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <span className="flex items-center gap-2 font-semibold">
                          {count > 0 ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-500 shrink-0" />
                          )}
                          <span>
                            {item.label} {count > 0 ? `(${count})` : ''}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-theme-accent">
                          <Camera className="w-3.5 h-3.5" />
                          Photo
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          className="hidden"
                          onChange={(e) =>
                            handlePhotoUpload(job, item.id, e.target.files?.[0])
                          }
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </main>
    </div>
  );
}
