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
  X,
  MapPin,
  Phone,
  Layers,
  Camera,
  CheckCircle2,
  Circle,
  Send,
  ShieldAlert,
  FileText,
  Plus,
  Compass,
  MessageSquare,
  Users,
  Mail,
  ExternalLink,
  Pencil,
  Star,
} from 'lucide-react';
import RoofSketchpadModal from './RoofSketchpadModal';
import {
  PIPELINE_STAGES,
  HOLD_STATUSES,
  PHOTO_CHECKLIST_ITEMS,
  CREW_OPTIONS,
} from '../data/seedData';
import { calculateJobFinancials } from '../services/dataAdapter';

export default function ContextInspectorPane({
  job,
  allJobs,
  customer,
  property,
  customerProperties,
  serviceTemplates,
  isOpen,
  onClose,
  onUpdateJob,
  onSelectJob,
  onOpenEstimator,
  onCreateNewJobAtProperty,
  isOnline,
  branding,
  emails = [],
  onAddEmail,
  onOpenCustomerPortal,
}) {
  const [inspectorTab, setInspectorTab] = useState('inspector');
  const [newNoteText, setNewNoteText] = useState('');
  const [photoPhase, setPhotoPhase] = useState('before');
  const [photoChecklistId, setPhotoChecklistId] = useState('before');
  const [photoCaption, setPhotoCaption] = useState('');
  const [quickEmailBody, setQuickEmailBody] = useState('');
  const [newLogText, setNewLogText] = useState('');
  const [isSketchOpen, setIsSketchOpen] = useState(false);

  if (!isOpen || !job) return null;

  const propertyHistoryJobs = allJobs.filter((j) => j.propertyId === job.propertyId);
  const fin = calculateJobFinancials(job);
  const template = serviceTemplates.find((t) => t.id === job.serviceTemplateId);
  const sharedPhotos = (job.photos || []).filter((p) => p.shareWithHomeowner);
  const jobEmails = emails.filter(
    (em) =>
      em.jobId === job.id ||
      (customer?.email &&
        (em.fromEmail?.toLowerCase() === customer.email.toLowerCase() ||
          em.toEmail?.toLowerCase() === customer.email.toLowerCase())) ||
      (job.adjusterEmail &&
        (em.fromEmail?.toLowerCase() === job.adjusterEmail.toLowerCase() ||
          em.toEmail?.toLowerCase() === job.adjusterEmail.toLowerCase()))
  );

  const firstName = customer?.name?.split(' ')[0] || 'there';
  const shortAddr = property?.address?.split(',')[0] || 'your property';
  const company = branding?.companyName || 'Velox Exteriors';

  const smsTemplates = [
    {
      label: 'On My Way',
      body: `Hi ${firstName}, this is ${company}. We're on our way to ${shortAddr} for your roof/exterior inspection!`,
    },
    {
      label: 'Quote Ready',
      body: `Hi ${firstName}, your ${company} proposal for ${job.title} ($${fin.contractTotal.toLocaleString()}) is ready to review. Let me know if you have any questions!`,
    },
    {
      label: 'Material Drop',
      body: `Hi ${firstName}, quick heads-up from ${company}: materials for your project at ${shortAddr} are scheduled to arrive ahead of our crew.`,
    },
  ];

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    const noteObj = {
      id: `n-${Date.now()}`,
      text: newNoteText.trim(),
      createdAt: new Date().toLocaleString([], {
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      synced: isOnline,
    };
    onUpdateJob(job.id, { notes: [noteObj, ...(job.notes || [])] });
    setNewNoteText('');
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const photoObj = {
        id: `p-${Date.now()}`,
        phase: photoPhase,
        checklistId: photoChecklistId,
        caption: photoCaption.trim() || `${photoPhase.toUpperCase()} — ${file.name}`,
        url: reader.result,
        shareWithHomeowner: true,
        synced: isOnline,
      };
      onUpdateJob(job.id, { photos: [...(job.photos || []), photoObj] });
      setPhotoCaption('');
    };
    reader.readAsDataURL(file);
  };

  const togglePhotoShare = (photoId) => {
    const updated = (job.photos || []).map((p) =>
      p.id === photoId ? { ...p, shareWithHomeowner: !p.shareWithHomeowner } : p
    );
    onUpdateJob(job.id, { photos: updated });
  };

  return (
    <aside data-tour="context-inspector" className="fixed inset-0 z-40 lg:static lg:z-auto w-full lg:w-[415px] xl:w-[450px] shrink-0 bg-theme-surface border-l border-white/10 flex flex-col h-full lg:h-[calc(100vh-57px)] shadow-2xl">
      <div className="px-4 py-3.5 bg-theme-card border-b border-white/10 shrink-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-theme-accent">
                Active Job Inspector
              </span>
              {customerProperties.length > 1 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/10 text-amber-300 font-bold">
                  {customerProperties.length} Properties
                </span>
              )}
            </div>
            <h3 className="font-extrabold text-sm sm:text-base text-white truncate mt-0.5">
              {customer?.name} — {property?.address?.split(',')[0]}
            </h3>
            <p className="text-xs text-slate-400 truncate">{job.title}</p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white transition"
            title="Close Inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-2.5 pt-2.5 border-t border-white/10">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Layers className="w-3 h-3 text-theme-accent" />
              Property History ({propertyHistoryJobs.length})
            </span>
            <button
              onClick={() => onCreateNewJobAtProperty(customer.id, property.id)}
              className="text-[10px] font-extrabold text-theme-accent hover:underline inline-flex items-center gap-0.5"
            >
              <Plus className="w-3 h-3" />
              New Job at Address
            </button>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {propertyHistoryJobs.map((hJob) => {
              const active = hJob.id === job.id;
              return (
                <button
                  key={hJob.id}
                  onClick={() => onSelectJob(hJob.id)}
                  className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] transition border ${
                    active
                      ? 'bg-theme-accent text-theme-accentText border-theme-accent font-extrabold'
                      : 'bg-theme-surface text-slate-300 border-white/10 hover:border-white/25 font-medium'
                  }`}
                >
                  {hJob.title}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex border-b border-white/10 bg-theme-surface px-3 shrink-0">
        {[
          { id: 'inspector', label: 'Aerial' },
          { id: 'emails', label: `Emails (${jobEmails.length})` },
          { id: 'photos', label: `Photos (${job.photos?.length || 0})` },
          { id: 'notes', label: `Notes (${job.notes?.length || 0})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setInspectorTab(t.id)}
            className={`px-3 py-2.5 text-xs font-bold border-b-2 transition ${
              inspectorTab === t.id
                ? 'border-theme-accent text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {inspectorTab === 'inspector' && (
          <>
            <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-theme-card group">
              <img
                src={
                  property?.aerialImageUrl ||
                  'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=80'
                }
                alt="Aerial roof view"
                className="w-full h-36 object-cover opacity-90 group-hover:scale-[1.02] transition duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md border border-white/15 text-[10px] font-extrabold text-theme-accent flex items-center gap-1">
                  <Compass className="w-3 h-3" />
                  {property?.roofSquares || '28.5 Sq'} • {property?.roofPitch || '6/12'}
                </span>
              </div>
              <button
                type="button"
                data-tour="sketch-btn" onClick={() => setIsSketchOpen(true)}
                className="absolute top-2.5 right-24 px-2.5 py-1 rounded-lg bg-theme-accent text-theme-accentText border border-white/15 text-[10px] font-extrabold inline-flex items-center gap-1 transition"
              >
                <Pencil className="w-3 h-3" />
                <span>Sketch</span>
              </button>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(property?.address || '')}`}
                target="_blank"
                rel="noreferrer"
                className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-black/75 hover:bg-black backdrop-blur-md border border-white/15 text-[10px] font-bold text-white inline-flex items-center gap-1 transition"
              >
                <MapPin className="w-3 h-3 text-theme-accent" />
                <span>Open Maps</span>
              </a>
              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-slate-200">
                <span className="truncate font-semibold">{property?.address}</span>
              </div>
            </div>

            {/* One-Tap Customer SMS Templates */}
            <div className="bg-theme-card/85 p-3 rounded-2xl border border-white/10 space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-theme-accent" />
                One-Tap Customer Text Updates
              </span>
              <div className="flex flex-wrap gap-1.5">
                {smsTemplates.map((tpl) => (
                  <a
                    key={tpl.label}
                    href={`sms:${customer?.phone || ''}?body=${encodeURIComponent(tpl.body)}`}
                    className="px-2.5 py-1.5 rounded-lg bg-theme-surface hover:brightness-125 border border-white/15 text-[11px] font-bold text-slate-200 hover:text-theme-accent transition"
                  >
                    {tpl.label} &rarr;
                  </a>
                ))}
              </div>
            </div>

            {/* Pipeline Stage, Crew Assignment & Scheduling */}
            <div className="grid grid-cols-2 gap-2.5 bg-theme-card/85 p-3 rounded-2xl border border-white/10">
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                  Pipeline Stage
                </label>
                <select
                  value={job.holdStatus ? '' : job.stage}
                  onChange={(e) =>
                    onUpdateJob(job.id, { stage: e.target.value, holdStatus: '' })
                  }
                  className="w-full px-2.5 py-1.5 rounded-xl bg-theme-surface border border-white/10 text-xs font-bold text-white"
                >
                  {PIPELINE_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                  Hold / Lost
                </label>
                <select
                  value={job.holdStatus || ''}
                  onChange={(e) => onUpdateJob(job.id, { holdStatus: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-theme-surface border border-white/10 text-xs text-slate-200"
                >
                  <option value="">Active Pipeline</option>
                  {HOLD_STATUSES.map((hs) => (
                    <option key={hs} value={hs}>
                      {hs}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2 grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1 flex items-center gap-1">
                    <Users className="w-3 h-3 text-theme-accent" />
                    Assigned Crew
                  </label>
                  <select
                    value={job.assignedCrew || 'Unassigned'}
                    onChange={(e) => onUpdateJob(job.id, { assignedCrew: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-theme-surface border border-white/10 text-xs font-semibold text-white"
                  >
                    {CREW_OPTIONS.map((crew) => (
                      <option key={crew} value={crew}>
                        {crew}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                    Install / Visit
                  </label>
                  <input
                    type="date"
                    value={job.scheduledDate || job.nextActionDue || ''}
                    onChange={(e) => onUpdateJob(job.id, { scheduledDate: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
                  />
                </div>
              </div>

              <div className="col-span-2 grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                    Next Action
                  </label>
                  <input
                    type="text"
                    value={job.nextAction || ''}
                    onChange={(e) => onUpdateJob(job.id, { nextAction: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                    Follow-Up Due
                  </label>
                  <input
                    type="date"
                    value={job.nextActionDue || ''}
                    onChange={(e) => onUpdateJob(job.id, { nextActionDue: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
                  />
                </div>
              </div>
            </div>

            <div className="bg-theme-card/85 p-3 rounded-2xl border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-300">
                  Roofing Checklist
                </span>
                <button
                  onClick={() => setInspectorTab('photos')}
                  className="text-[11px] font-bold text-theme-accent hover:underline"
                >
                  + Add / Share Photos
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {PHOTO_CHECKLIST_ITEMS.map((item) => {
                  const count = (job.photos || []).filter(
                    (p) => p.checklistId === item.id
                  ).length;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setInspectorTab('photos')}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] text-left transition ${
                        count > 0
                          ? 'bg-emerald-950/50 border-emerald-500/30 text-emerald-300 font-semibold'
                          : 'bg-theme-surface border-white/5 text-slate-400 hover:border-white/20'
                      }`}
                    >
                      {count > 0 ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                      )}
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Fields (Configured in Settings) */}
            {(branding?.customFieldDefs || []).length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-theme-card/85 p-3 rounded-2xl border border-white/10">
                {branding.customFieldDefs.map((cf) => (
                  <div key={cf.id}>
                    <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                      {cf.label}
                    </label>
                    <input
                      type="text"
                      value={job.customFields?.[cf.id] || ''}
                      onChange={(e) =>
                        onUpdateJob(job.id, {
                          customFields: {
                            ...(job.customFields || {}),
                            [cf.id]: e.target.value,
                          },
                        })
                      }
                      placeholder="—"
                      className="w-full px-2 py-1 rounded-lg bg-theme-surface border border-white/10 text-xs text-white"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Daily Field Log / Site Diary */}
            <div className="bg-theme-card/85 p-3 rounded-2xl border border-white/10 space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-300 block">
                Daily Field Log / Site Diary
              </span>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newLogText.trim()) return;
                  const entry = {
                    id: `dl-${Date.now()}`,
                    text: newLogText.trim(),
                    time: new Date().toLocaleString([], {
                      month: 'short',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    }),
                  };
                  onUpdateJob(job.id, { fieldLogs: [entry, ...(job.fieldLogs || [])] });
                  setNewLogText('');
                }}
                className="flex gap-1.5"
              >
                <input
                  type="text"
                  value={newLogText}
                  onChange={(e) => setNewLogText(e.target.value)}
                  placeholder="Crew check-in, material drop, inspection..."
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-theme-accent text-theme-accentText text-[11px] font-extrabold"
                >
                  Log
                </button>
              </form>
              {(job.fieldLogs || []).length > 0 && (
                <div className="space-y-1.5 max-h-28 overflow-y-auto pt-1">
                  {job.fieldLogs.map((l) => (
                    <div key={l.id} className="text-[11px] text-slate-300 flex justify-between gap-2">
                      <span>{l.text}</span>
                      <span className="text-[10px] text-slate-500 shrink-0">{l.time}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-slate-300">Field Specs &amp; Measurements</span>
                <span className="text-slate-400">{template?.name}</span>
              </div>
              <textarea
                rows={2}
                value={job.measurements || ''}
                onChange={(e) => onUpdateJob(job.id, { measurements: e.target.value })}
                placeholder="Squares, pitch, waste %, gutter linear feet..."
                className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-theme-accent"
              />
            </div>
          </>
        )}

        {inspectorTab === 'emails' && (
          <div className="space-y-3.5">
            <div className="p-3 rounded-xl bg-theme-card border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-theme-accent flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" />
                  Send Email to {customer?.name || 'Customer'}
                </span>
                <span className="text-[10px] text-slate-400">
                  {customer?.email || 'No email on file'}
                </span>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!quickEmailBody.trim() || !onAddEmail) return;
                  onAddEmail(
                    {
                      id: `em-${Date.now()}`,
                      threadId: `th-${job.id}`,
                      jobId: job.id,
                      customerId: customer?.id || '',
                      direction: 'outbound',
                      fromName: `${branding?.ownerName || 'Owner'} (${company})`,
                      fromEmail: branding?.email || '',
                      toEmail: customer?.email || 'customer@example.com',
                      subject: `${job.title} — Update from ${company}`,
                      snippet: quickEmailBody.trim().slice(0, 100),
                      body: quickEmailBody.trim(),
                      date: 'Just now',
                      unread: false,
                      labelName: 'JobForge',
                    },
                    false
                  );
                  setQuickEmailBody('');
                }}
                className="space-y-2"
              >
                <textarea
                  rows={3}
                  value={quickEmailBody}
                  onChange={(e) => setQuickEmailBody(e.target.value)}
                  placeholder={`Email ${customer?.email || 'customer'} directly from JobForge...`}
                  className="w-full px-3 py-2 rounded-lg bg-theme-surface border border-white/10 text-xs text-white"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send &amp; Log to JobForge Folder</span>
                </button>
              </form>
            </div>

            <div className="space-y-2.5">
              {jobEmails.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  No emails tagged &ldquo;JobForge&rdquo; for this job yet.
                </p>
              ) : (
                jobEmails.map((em) => (
                  <div
                    key={em.id}
                    className="p-3 rounded-xl bg-theme-card border border-white/10 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-white truncate">
                        {em.direction === 'outbound' ? `To: ${em.toEmail}` : em.fromName}
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0">{em.date}</span>
                    </div>
                    <p className="font-bold text-theme-accent text-[11px]">{em.subject}</p>
                    <p className="text-slate-300 text-[11px] whitespace-pre-wrap leading-relaxed">
                      {em.body}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {inspectorTab === 'photos' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-theme-card p-3 rounded-xl border border-white/10">
              <div>
                <p className="text-xs font-bold text-white">Homeowner Photo Summary</p>
                <p className="text-[11px] text-slate-400">
                  {sharedPhotos.length} photos selected to send
                </p>
              </div>
              <button
                onClick={() =>
                  alert(
                    `Homeowner Photo Summary link ready for ${customer?.name} (${sharedPhotos.length} photos).`
                  )
                }
                className="px-3 py-1.5 rounded-lg bg-theme-accent text-theme-accentText text-xs font-extrabold inline-flex items-center gap-1"
              >
                <Send className="w-3 h-3" />
                Send Link
              </button>
            </div>

            <div className="p-3 rounded-xl border border-dashed border-white/15 bg-theme-card/50 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={photoPhase}
                  onChange={(e) => setPhotoPhase(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs font-bold text-white"
                >
                  <option value="before">Before</option>
                  <option value="during">During</option>
                  <option value="after">After</option>
                </select>
                <select
                  value={photoChecklistId}
                  onChange={(e) => setPhotoChecklistId(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs text-white"
                >
                  {PHOTO_CHECKLIST_ITEMS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={photoCaption}
                onChange={(e) => setPhotoCaption(e.target.value)}
                placeholder="Photo caption..."
                className="w-full px-3 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs text-white"
              />
              <label className="w-full py-2 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-110 transition">
                <Camera className="w-4 h-4" />
                <span>Capture / Upload Roof Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="space-y-3">
              {(job.photos || []).map((photo) => (
                <div
                  key={photo.id}
                  className="rounded-xl border border-white/10 overflow-hidden bg-theme-card"
                >
                  <img
                    src={photo.url}
                    alt={photo.caption}
                    className="w-full h-36 object-cover"
                  />
                  <div className="p-2.5 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-theme-surface text-theme-accent">
                        {photo.phase} • {photo.checklistId}
                      </span>
                      <label className="inline-flex items-center gap-1 text-[10px] text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={photo.shareWithHomeowner}
                          onChange={() => togglePhotoShare(photo.id)}
                        />
                        <span>Include</span>
                      </label>
                    </div>
                    <p className="text-xs text-slate-200 font-medium">{photo.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {inspectorTab === 'notes' && (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-theme-card border border-white/10 space-y-2.5">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(job.isInsurance)}
                  onChange={(e) => onUpdateJob(job.id, { isInsurance: e.target.checked })}
                />
                <ShieldAlert className="w-4 h-4 text-purple-400" />
                <span>Insurance Claim Involved</span>
              </label>
              {job.isInsurance && (
                <div className="space-y-2 pt-1">
                  <input
                    type="text"
                    value={job.insuranceClaimNum || ''}
                    onChange={(e) =>
                      onUpdateJob(job.id, { insuranceClaimNum: e.target.value })
                    }
                    placeholder="Claim Number..."
                    className="w-full px-2.5 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={job.adjusterName || ''}
                    onChange={(e) => onUpdateJob(job.id, { adjusterName: e.target.value })}
                    placeholder="Adjuster Name & Carrier..."
                    className="w-full px-2.5 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs text-white"
                  />
                  <input
                    type="tel"
                    value={job.adjusterPhone || ''}
                    onChange={(e) => onUpdateJob(job.id, { adjusterPhone: e.target.value })}
                    placeholder="Adjuster Phone..."
                    className="w-full px-2.5 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs text-white"
                  />
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <input
                      type="number"
                      value={job.insuranceRcv || ''}
                      onChange={(e) => onUpdateJob(job.id, { insuranceRcv: e.target.value })}
                      placeholder="RCV ($)"
                      className="px-2.5 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs text-white"
                    />
                    <input
                      type="number"
                      value={job.insuranceAcv || ''}
                      onChange={(e) => onUpdateJob(job.id, { insuranceAcv: e.target.value })}
                      placeholder="ACV ($)"
                      className="px-2.5 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs text-white"
                    />
                    <input
                      type="number"
                      value={job.insuranceDeductible || ''}
                      onChange={(e) => onUpdateJob(job.id, { insuranceDeductible: e.target.value })}
                      placeholder="Deductible ($)"
                      className="px-2.5 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs text-white"
                    />
                    <input
                      type="number"
                      value={job.insuranceDepreciation || ''}
                      onChange={(e) => onUpdateJob(job.id, { insuranceDepreciation: e.target.value })}
                      placeholder="Recov. Depr. ($)"
                      className="px-2.5 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs text-white"
                    />
                  </div>
                  <select
                    value={job.supplementStatus || 'Pending'}
                    onChange={(e) => onUpdateJob(job.id, { supplementStatus: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs font-bold text-purple-300"
                  >
                    <option value="Pending">Supplement: Pending</option>
                    <option value="Submitted">Supplement: Submitted</option>
                    <option value="Approved">Supplement: Approved</option>
                  </select>
                </div>
              )}
            </div>

            <form onSubmit={handleAddNote} className="flex gap-1.5">
              <input
                type="text"
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Add quick field note..."
                className="flex-1 px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-xs text-white"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold"
              >
                Add
              </button>
            </form>

            <div className="space-y-2">
              {(job.notes || []).map((n) => (
                <div
                  key={n.id}
                  className="p-2.5 rounded-xl bg-theme-card border border-white/10 text-xs space-y-1"
                >
                  <p className="text-slate-200">{n.text}</p>
                  <p className="text-[10px] text-slate-500">{n.createdAt}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Sticky Quote & Customer Action Dock */}
      <div className="p-4 bg-theme-card border-t border-white/10 shrink-0 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Quick Quote Preview
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-black text-white">
                ${fin.contractTotal.toLocaleString()}
              </span>
              {fin.contractTotal > 0 && (
                <span className="text-[11px] font-bold text-emerald-400">
                  ($
                  {(fin.hasActualExpenses ? fin.realNetProfit : fin.netProfit).toLocaleString()}{' '}
                  {fin.hasActualExpenses ? 'real' : 'est.'} profit)
                </span>
              )}
            </div>
          </div>
          {fin.balanceDue > 0 && fin.totalPaid > 0 && (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
              Due: ${fin.balanceDue.toLocaleString()}
            </span>
          )}
        </div>

        {job.stage === 'Paid & Closed' && (
          <a
            href={`sms:${customer?.phone || ''}?body=${encodeURIComponent(
              `Hi ${firstName}, thank you for trusting ${company} with your project at ${shortAddr}! If you loved our work, we'd really appreciate a quick Google review: ${branding?.googleReviewUrl || ''}`
            )}`}
            className="w-full py-2 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-[11px] font-extrabold text-amber-300 inline-flex items-center justify-center gap-1.5 transition"
          >
            <Star className="w-3.5 h-3.5" />
            <span>Send Google Review Request SMS</span>
          </a>
        )}

        {onOpenCustomerPortal && (
          <button
            onClick={() => onOpenCustomerPortal(job.id)}
            className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] font-bold text-[#00D2FF] inline-flex items-center justify-center gap-1.5 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Preview Homeowner Portal Link</span>
          </button>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            data-tour="open-estimator-btn" onClick={() => onOpenEstimator(job.id)}
            className="py-2.5 px-3 rounded-xl bg-theme-surface hover:brightness-125 border border-white/15 text-xs font-extrabold text-white inline-flex items-center justify-center gap-1.5 transition"
          >
            <FileText className="w-3.5 h-3.5 text-theme-accent" />
            <span>{fin.contractTotal > 0 ? 'View Estimate' : 'Build Quote'}</span>
          </button>

          <a
            href={`tel:${customer?.phone || ''}`}
            className="py-2.5 px-3 rounded-xl text-xs font-extrabold bg-theme-accent text-theme-accentText inline-flex items-center justify-center gap-1.5 shadow-md hover:brightness-110 transition"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call Customer</span>
          </a>
        </div>
      </div>
      <RoofSketchpadModal
        isOpen={isSketchOpen}
        onClose={() => setIsSketchOpen(false)}
        aerialUrl={property?.aerialImageUrl}
        jobTitle={job.title}
        onSaveToPhotos={(dataUrl) => {
          const photoObj = {
            id: `p-sketch-${Date.now()}`,
            phase: 'before',
            checklistId: 'before',
            caption: 'Annotated Roof Sketch / Damage Map',
            url: dataUrl,
            shareWithHomeowner: true,
            synced: isOnline,
          };
          onUpdateJob(job.id, { photos: [photoObj, ...(job.photos || [])] });
          setInspectorTab('photos');
        }}
      />
    </aside>
  );
}
