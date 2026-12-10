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
  Compass,
} from 'lucide-react';
import {
  PIPELINE_STAGES,
  HOLD_STATUSES,
  PHOTO_CHECKLIST_ITEMS,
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
}) {
  const [inspectorTab, setInspectorTab] = useState('inspector'); // 'inspector' | 'photos' | 'notes'
  const [newNoteText, setNewNoteText] = useState('');
  const [photoPhase, setPhotoPhase] = useState('before');
  const [photoChecklistId, setPhotoChecklistId] = useState('before');
  const [photoCaption, setPhotoCaption] = useState('');

  if (!isOpen || !job) return null;

  const propertyHistoryJobs = allJobs.filter((j) => j.propertyId === job.propertyId);
  const fin = calculateJobFinancials(job);
  const template = serviceTemplates.find((t) => t.id === job.serviceTemplateId);
  const sharedPhotos = (job.photos || []).filter((p) => p.shareWithHomeowner);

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
    <aside className="fixed inset-0 z-40 lg:static lg:z-auto w-full lg:w-[410px] xl:w-[445px] shrink-0 bg-[#0B1626] border-l border-cyan-500/20 flex flex-col h-full lg:h-[calc(100vh-57px)] shadow-2xl">
      {/* Inspector Header */}
      <div className="px-4 py-3.5 bg-[#0F1E33] border-b border-slate-800 shrink-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#00B4D8]">
                Active Job Inspector
              </span>
              {customerProperties.length > 1 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold">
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
            className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition"
            title="Close Inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Property Multi-Job History Switcher */}
        <div className="mt-2.5 pt-2.5 border-t border-slate-800/90">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Layers className="w-3 h-3 text-[#00B4D8]" />
              Property History ({propertyHistoryJobs.length})
            </span>
            <button
              onClick={() => onCreateNewJobAtProperty(customer.id, property.id)}
              className="text-[10px] font-extrabold text-[#00B4D8] hover:underline inline-flex items-center gap-0.5"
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
                      ? 'bg-[#00B4D8] text-slate-950 border-[#00B4D8] font-extrabold'
                      : 'bg-[#0B1626] text-slate-300 border-slate-700 hover:border-slate-500 font-medium'
                  }`}
                >
                  {hJob.title}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex border-b border-slate-800 bg-[#0B1626] px-3 shrink-0">
        {[
          { id: 'inspector', label: 'Aerial & Scope' },
          { id: 'photos', label: `Photos (${job.photos?.length || 0})` },
          { id: 'notes', label: `Notes & Ins. (${job.notes?.length || 0})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setInspectorTab(t.id)}
            className={`px-3 py-2.5 text-xs font-bold border-b-2 transition ${
              inspectorTab === t.id
                ? 'border-[#00B4D8] text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {inspectorTab === 'inspector' && (
          <>
            {/* Satellite Aerial Roof Preview Card (Signature Option 1 Element) */}
            <div className="relative rounded-2xl overflow-hidden border border-cyan-500/25 bg-[#0F1E33] group">
              <img
                src={
                  property?.aerialImageUrl ||
                  'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=80'
                }
                alt="Aerial roof view"
                className="w-full h-40 object-cover opacity-90 group-hover:scale-[1.02] transition duration-300"
              />
              {/* Measurement HUD Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#070F1B] via-transparent to-[#070F1B]/40" />
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-md bg-slate-950/80 backdrop-blur-md border border-cyan-400/30 text-[10px] font-extrabold text-cyan-300 flex items-center gap-1">
                  <Compass className="w-3 h-3" />
                  {property?.roofSquares || '28.5 Sq'} • {property?.roofPitch || '6/12'}
                </span>
              </div>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(property?.address || '')}`}
                target="_blank"
                rel="noreferrer"
                className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-slate-950/80 hover:bg-slate-900 backdrop-blur-md border border-white/15 text-[10px] font-bold text-white inline-flex items-center gap-1 transition"
              >
                <MapPin className="w-3 h-3 text-[#00B4D8]" />
                <span>Open Maps</span>
              </a>
              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-slate-200">
                <span className="truncate font-semibold">{property?.address}</span>
              </div>
            </div>

            {/* Stage & Next Action Quick Controls */}
            <div className="grid grid-cols-2 gap-2.5 bg-[#0F1E33]/80 p-3 rounded-2xl border border-slate-800">
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                  Pipeline Stage
                </label>
                <select
                  value={job.holdStatus ? '' : job.stage}
                  onChange={(e) =>
                    onUpdateJob(job.id, { stage: e.target.value, holdStatus: '' })
                  }
                  className="w-full px-2.5 py-1.5 rounded-xl bg-[#0B1626] border border-slate-700 text-xs font-bold text-white"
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
                  className="w-full px-2.5 py-1.5 rounded-xl bg-[#0B1626] border border-slate-700 text-xs text-slate-200"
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
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                    Next Action
                  </label>
                  <input
                    type="text"
                    value={job.nextAction || ''}
                    onChange={(e) => onUpdateJob(job.id, { nextAction: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[#0B1626] border border-slate-700 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={job.nextActionDue || ''}
                    onChange={(e) => onUpdateJob(job.id, { nextActionDue: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-xl bg-[#0B1626] border border-slate-700 text-xs text-white"
                  />
                </div>
              </div>
            </div>

            {/* Inline Roofing Photo Checklist */}
            <div className="bg-[#0F1E33]/80 p-3 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-300">
                  Roofing Checklist
                </span>
                <button
                  onClick={() => setInspectorTab('photos')}
                  className="text-[11px] font-bold text-[#00B4D8] hover:underline"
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
                          : 'bg-[#0B1626] border-slate-800 text-slate-400 hover:border-slate-700'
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

            {/* Field Measurements */}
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
                className="w-full px-3 py-2 rounded-xl bg-[#0F1E33] border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#00B4D8]"
              />
            </div>
          </>
        )}

        {inspectorTab === 'photos' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-[#0F1E33] p-3 rounded-xl border border-slate-800">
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
                className="px-3 py-1.5 rounded-lg bg-[#00B4D8] text-slate-950 text-xs font-extrabold inline-flex items-center gap-1"
              >
                <Send className="w-3 h-3" />
                Send Link
              </button>
            </div>

            <div className="p-3 rounded-xl border border-dashed border-slate-700 bg-[#0F1E33]/50 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={photoPhase}
                  onChange={(e) => setPhotoPhase(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#0B1626] border border-slate-700 text-xs font-bold text-white"
                >
                  <option value="before">Before</option>
                  <option value="during">During</option>
                  <option value="after">After</option>
                </select>
                <select
                  value={photoChecklistId}
                  onChange={(e) => setPhotoChecklistId(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#0B1626] border border-slate-700 text-xs text-white"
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
                className="w-full px-3 py-1.5 rounded-lg bg-[#0B1626] border border-slate-700 text-xs text-white"
              />
              <label className="w-full py-2 rounded-xl bg-[#00B4D8] text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-110 transition">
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
                  className="rounded-xl border border-slate-800 overflow-hidden bg-[#0F1E33]"
                >
                  <img
                    src={photo.url}
                    alt={photo.caption}
                    className="w-full h-36 object-cover"
                  />
                  <div className="p-2.5 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-slate-800 text-cyan-300">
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
            {/* Insurance Tagging */}
            <div className="p-3 rounded-xl bg-[#0F1E33] border border-slate-800 space-y-2.5">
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
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B1626] border border-slate-700 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={job.adjusterName || ''}
                    onChange={(e) => onUpdateJob(job.id, { adjusterName: e.target.value })}
                    placeholder="Adjuster Name & Carrier..."
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B1626] border border-slate-700 text-xs text-white"
                  />
                  <input
                    type="tel"
                    value={job.adjusterPhone || ''}
                    onChange={(e) => onUpdateJob(job.id, { adjusterPhone: e.target.value })}
                    placeholder="Adjuster Phone..."
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B1626] border border-slate-700 text-xs text-white"
                  />
                </div>
              )}
            </div>

            {/* Field Notes */}
            <form onSubmit={handleAddNote} className="flex gap-1.5">
              <input
                type="text"
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Add quick field note..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#0F1E33] border border-slate-700 text-xs text-white"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-[#00B4D8] text-slate-950 text-xs font-extrabold"
              >
                Add
              </button>
            </form>

            <div className="space-y-2">
              {(job.notes || []).map((n) => (
                <div
                  key={n.id}
                  className="p-2.5 rounded-xl bg-[#0F1E33] border border-slate-800 text-xs space-y-1"
                >
                  <p className="text-slate-200">{n.text}</p>
                  <p className="text-[10px] text-slate-500">{n.createdAt}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Sticky Quote & Customer Action Dock (Signature Option 1 Footer) */}
      <div className="p-4 bg-[#0F1E33] border-t border-cyan-500/20 shrink-0 space-y-3">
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
                  (${fin.netProfit.toLocaleString()} est. profit)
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

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onOpenEstimator(job.id)}
            className="py-2.5 px-3 rounded-xl bg-[#152742] hover:bg-[#1E3659] border border-slate-700 text-xs font-extrabold text-white inline-flex items-center justify-center gap-1.5 transition"
          >
            <FileText className="w-3.5 h-3.5 text-[#00B4D8]" />
            <span>{fin.contractTotal > 0 ? 'View Estimate' : 'Build Quote'}</span>
          </button>

          <a
            href={`tel:${customer?.phone || ''}`}
            className="py-2.5 px-3 rounded-xl text-xs font-extrabold text-slate-950 inline-flex items-center justify-center gap-1.5 shadow-md shadow-cyan-500/20 hover:brightness-110 transition"
            style={{ backgroundColor: branding.accentColor || '#00B4D8' }}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call Customer</span>
          </a>
        </div>
      </div>
    </aside>
  );
}
