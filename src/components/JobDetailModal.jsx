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
  ExternalLink,
  WifiOff,
} from 'lucide-react';
import {
  PIPELINE_STAGES,
  HOLD_STATUSES,
  PHOTO_CHECKLIST_ITEMS,
} from '../data/seedData';
import { calculateJobFinancials } from '../services/dataAdapter';

export default function JobDetailModal({
  job,
  allJobs,
  customer,
  property,
  customerProperties,
  serviceTemplates,
  onClose,
  onUpdateJob,
  onSelectJob,
  onOpenEstimator,
  onCreateNewJobAtProperty,
  isOnline,
  branding,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [newNoteText, setNewNoteText] = useState('');
  const [photoPhase, setPhotoPhase] = useState('before');
  const [photoChecklistId, setPhotoChecklistId] = useState('before');
  const [photoCaption, setPhotoCaption] = useState('');
  const [showPhotoSummaryPreview, setShowPhotoSummaryPreview] = useState(false);

  if (!job) return null;

  const propertyHistoryJobs = allJobs.filter((j) => j.propertyId === job.propertyId);
  const fin = calculateJobFinancials(job);
  const template = serviceTemplates.find((t) => t.id === job.serviceTemplateId);

  const handleStageChange = (newStage) => {
    onUpdateJob(job.id, { stage: newStage, holdStatus: '' });
  };

  const handleHoldStatusChange = (status) => {
    onUpdateJob(job.id, { holdStatus: status });
  };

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

  const sharedPhotos = (job.photos || []).filter((p) => p.shareWithHomeowner);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top Mobile-Friendly Header */}
        <div
          className="px-4 sm:px-6 py-4 text-white shrink-0"
          style={{ backgroundColor: branding.primaryColor || '#0f172a' }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-bold text-base sm:text-lg leading-tight">
                  {customer?.name}
                </h2>
                <span className="text-xs px-2 py-0.5 rounded bg-white/15 text-slate-200">
                  {customer?.customerType}
                </span>
                {customerProperties.length > 1 && (
                  <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-200">
                    {customerProperties.length} Properties Owned
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-300 flex-wrap">
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(property?.address || '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white underline decoration-white/30"
                >
                  <MapPin className="w-3.5 h-3.5 text-orange-400" />
                  <span>{property?.address}</span>
                </a>
                {customer?.phone && (
                  <a
                    href={`tel:${customer.phone}`}
                    className="inline-flex items-center gap-1 hover:text-white"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{customer.phone}</span>
                  </a>
                )}
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Property History Switcher (Separates past repairs from new replacements at same address) */}
          <div className="mt-3 pt-3 border-t border-white/15">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-orange-400" />
                Jobs at This Property ({propertyHistoryJobs.length})
              </span>
              <button
                onClick={() => onCreateNewJobAtProperty(customer.id, property.id)}
                className="text-[11px] font-semibold text-orange-300 hover:text-orange-200 inline-flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                New Job at This Address
              </button>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {propertyHistoryJobs.map((hJob) => {
                const active = hJob.id === job.id;
                return (
                  <button
                    key={hJob.id}
                    onClick={() => onSelectJob(hJob.id)}
                    className={`shrink-0 px-2.5 py-1 rounded-md text-xs font-medium transition border ${
                      active
                        ? 'bg-white text-slate-900 border-white font-bold'
                        : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
                    }`}
                  >
                    {hJob.title} ({hJob.holdStatus || hJob.stage})
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-4 shrink-0">
          {[
            { id: 'overview', label: 'Overview & Notes' },
            { id: 'photos', label: `Photos & Checklist (${job.photos?.length || 0})` },
            { id: 'insurance', label: job.isInsurance ? 'Insurance Claim ●' : 'Insurance' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition ${
                activeTab === tab.id
                  ? 'border-orange-600 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}

          <button
            onClick={() => onOpenEstimator(job.id)}
            className="ml-auto my-1.5 px-3 py-1 rounded-lg text-xs font-bold text-white inline-flex items-center gap-1.5 shadow-xs"
            style={{ backgroundColor: branding.accentColor || '#ea580c' }}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>
              {fin.contractTotal > 0
                ? `Quote / Invoice ($${fin.contractTotal.toLocaleString()})`
                : 'Build Quote'}
            </span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {activeTab === 'overview' && (
            <>
              {/* Stage & Next Action Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Pipeline Stage
                  </label>
                  <select
                    value={job.holdStatus ? '' : job.stage}
                    onChange={(e) => handleStageChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-semibold bg-white"
                  >
                    {PIPELINE_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Hold / Lost Status
                  </label>
                  <select
                    value={job.holdStatus || ''}
                    onChange={(e) => handleHoldStatusChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="">Active in Pipeline</option>
                    {HOLD_STATUSES.map((hs) => (
                      <option key={hs} value={hs}>
                        {hs}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Next Action
                  </label>
                  <input
                    type="text"
                    value={job.nextAction || ''}
                    onChange={(e) => onUpdateJob(job.id, { nextAction: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Next Action Due Date
                  </label>
                  <input
                    type="date"
                    value={job.nextActionDue || ''}
                    onChange={(e) => onUpdateJob(job.id, { nextActionDue: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  />
                </div>
              </div>

              {/* Field Measurements & Scope */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800">
                    Field Measurements & Roof/Exterior Specs
                  </label>
                  <span className="text-[11px] text-slate-500">
                    Template: <strong>{template?.name || 'Custom'}</strong>
                  </span>
                </div>
                <textarea
                  rows={2}
                  value={job.measurements || ''}
                  onChange={(e) => onUpdateJob(job.id, { measurements: e.target.value })}
                  placeholder="Enter roof squares, pitch, waste %, gutter linear feet, flashing details..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              {/* Financial Quick Summary */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[11px] text-slate-500 font-medium">Contract Total</p>
                  <p className="text-base font-bold text-slate-900 mt-0.5">
                    ${fin.contractTotal.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
                  <p className="text-[11px] text-emerald-700 font-medium">Paid to Date</p>
                  <p className="text-base font-bold text-emerald-800 mt-0.5">
                    ${fin.totalPaid.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                  <p className="text-[11px] text-amber-800 font-medium">Balance Due</p>
                  <p className="text-base font-bold text-amber-900 mt-0.5">
                    ${fin.balanceDue.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Quick Field Notes (Offline-Cached) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Field Notes & Call Log
                  </h3>
                  {!isOnline && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-medium">
                      <WifiOff className="w-3 h-3" /> Saving offline to device
                    </span>
                  )}
                </div>

                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Leave a quick field note..."
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg text-xs font-bold text-white shrink-0"
                    style={{ backgroundColor: branding.primaryColor || '#0f172a' }}
                  >
                    Add Note
                  </button>
                </form>

                <div className="space-y-2">
                  {(job.notes || []).length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No notes recorded yet.</p>
                  ) : (
                    job.notes.map((n) => (
                      <div
                        key={n.id}
                        className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1"
                      >
                        <p className="text-slate-800">{n.text}</p>
                        <p className="text-[10px] text-slate-400">{n.createdAt}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}

          {activeTab === 'photos' && (
            <div className="space-y-5">
              {/* Roofing Photo Checklist Status */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Roofing Photo Checklist
                  </h3>
                  <button
                    onClick={() => setShowPhotoSummaryPreview(!showPhotoSummaryPreview)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:underline"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Homeowner Photo Summary ({sharedPhotos.length})</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PHOTO_CHECKLIST_ITEMS.map((item) => {
                    const count = (job.photos || []).filter(
                      (p) => p.checklistId === item.id
                    ).length;
                    return (
                      <div
                        key={item.id}
                        className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs ${
                          count > 0
                            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900 font-medium'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        {count > 0 ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                        )}
                        <span className="truncate">{item.label}</span>
                        <span className="ml-auto text-[10px] font-bold">({count})</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Homeowner Photo Summary Preview Drawer */}
              {showPhotoSummaryPreview && (
                <div className="p-4 rounded-xl bg-orange-50 border border-orange-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-xs text-orange-950">
                      Homeowner Inspection Summary Link Preview ({sharedPhotos.length} selected)
                    </h4>
                    <button
                      onClick={() => {
                        alert(
                          `Shareable Homeowner Photo Summary ready for ${customer?.name} (${sharedPhotos.length} photos included).`
                        );
                      }}
                      className="px-3 py-1 rounded-md bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Copy / Text Link
                    </button>
                  </div>
                  <p className="text-xs text-orange-900">
                    Check or uncheck photos below to control which photos appear in the clean report sent to {customer?.name}.
                  </p>
                </div>
              )}

              {/* Add Photo Form (iPhone Camera / Gallery Ready) */}
              <div className="p-3.5 rounded-xl border border-dashed border-slate-300 bg-white space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={photoPhase}
                    onChange={(e) => setPhotoPhase(e.target.value)}
                    className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                  >
                    <option value="before">Phase: Before</option>
                    <option value="during">Phase: During</option>
                    <option value="after">Phase: After</option>
                  </select>

                  <select
                    value={photoChecklistId}
                    onChange={(e) => setPhotoChecklistId(e.target.value)}
                    className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    {PHOTO_CHECKLIST_ITEMS.map((item) => (
                      <option key={item.id} value={item.id}>
                        Tag: {item.label}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={photoCaption}
                    onChange={(e) => setPhotoCaption(e.target.value)}
                    placeholder="Photo caption..."
                    className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>

                <label
                  className="w-full py-2.5 rounded-lg text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer hover:opacity-95"
                  style={{ backgroundColor: branding.accentColor || '#ea580c' }}
                >
                  <Camera className="w-4 h-4" />
                  <span>Take Photo or Upload from Phone</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Photo Gallery Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(job.photos || []).map((photo) => (
                  <div
                    key={photo.id}
                    className="rounded-xl border border-slate-200 overflow-hidden bg-white shadow-xs"
                  >
                    <img
                      src={photo.url}
                      alt={photo.caption}
                      className="w-full h-44 object-cover bg-slate-100"
                    />
                    <div className="p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {photo.phase} • {photo.checklistId}
                        </span>
                        <label className="inline-flex items-center gap-1 text-[11px] text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={photo.shareWithHomeowner}
                            onChange={() => togglePhotoShare(photo.id)}
                          />
                          <span>Include in Summary</span>
                        </label>
                      </div>
                      <p className="text-xs text-slate-800 font-medium">{photo.caption}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'insurance' && (
            <div className="space-y-4">
              <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(job.isInsurance)}
                  onChange={(e) => onUpdateJob(job.id, { isInsurance: e.target.checked })}
                />
                <ShieldAlert className="w-4 h-4 text-purple-600" />
                <span>Tag this job as an Insurance Claim</span>
              </label>

              {job.isInsurance && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-purple-50/50 p-4 rounded-xl border border-purple-200">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Insurance Claim Number
                    </label>
                    <input
                      type="text"
                      value={job.insuranceClaimNum || ''}
                      onChange={(e) =>
                        onUpdateJob(job.id, { insuranceClaimNum: e.target.value })
                      }
                      placeholder="e.g. SF-882910-HAIL"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Adjuster Name & Carrier
                    </label>
                    <input
                      type="text"
                      value={job.adjusterName || ''}
                      onChange={(e) => onUpdateJob(job.id, { adjusterName: e.target.value })}
                      placeholder="e.g. Trevor Vance (State Farm)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Adjuster Phone
                    </label>
                    <input
                      type="tel"
                      value={job.adjusterPhone || ''}
                      onChange={(e) => onUpdateJob(job.id, { adjusterPhone: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Adjuster Email
                    </label>
                    <input
                      type="email"
                      value={job.adjusterEmail || ''}
                      onChange={(e) => onUpdateJob(job.id, { adjusterEmail: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
