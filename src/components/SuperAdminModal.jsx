import React, { useState } from 'react';
import { X, ShieldCheck, Palette, FileText } from 'lucide-react';

export default function SuperAdminModal({
  isOpen,
  onClose,
  branding,
  setBranding,
  serviceTemplates,
  setServiceTemplates,
}) {
  const [selectedTplId, setSelectedTplId] = useState(serviceTemplates[0]?.id || '');

  if (!isOpen) return null;

  const activeTemplate =
    serviceTemplates.find((t) => t.id === selectedTplId) || serviceTemplates[0];

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setBranding({ ...branding, logoDataUrl: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const updateTemplateField = (field, value) => {
    setServiceTemplates(
      serviceTemplates.map((t) =>
        t.id === activeTemplate.id ? { ...t, [field]: value } : t
      )
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-[#0B1626] text-slate-100 rounded-2xl shadow-2xl border border-cyan-500/25 w-full max-w-2xl max-h-[92vh] overflow-y-auto">
        <div className="px-5 py-4 bg-[#070F1B] border-b border-slate-800 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#00B4D8]" />
            <div>
              <h2 className="font-extrabold text-sm sm:text-base text-white">
                Developer White-Label &amp; Template Controls
              </h2>
              <p className="text-[11px] text-slate-400">
                Admin-locked branding, Ocean Crest colors, and service warranty templates
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-[#00B4D8]" />
              <span>Contractor Brand Identity &amp; Colors</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={branding.companyName}
                  onChange={(e) => setBranding({ ...branding, companyName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#0F1E33] border border-slate-700 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Owner / Primary User Name
                </label>
                <input
                  type="text"
                  value={branding.ownerName}
                  onChange={(e) => setBranding({ ...branding, ownerName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#0F1E33] border border-slate-700 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Primary Surface Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={branding.primaryColor}
                    onChange={(e) =>
                      setBranding({ ...branding, primaryColor: e.target.value })
                    }
                    className="h-9 w-12 rounded-lg border border-slate-700 cursor-pointer bg-transparent"
                  />
                  <span className="text-xs font-mono text-slate-400">
                    {branding.primaryColor}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Accent / Action Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={branding.accentColor}
                    onChange={(e) =>
                      setBranding({ ...branding, accentColor: e.target.value })
                    }
                    className="h-9 w-12 rounded-lg border border-slate-700 cursor-pointer bg-transparent"
                  />
                  <span className="text-xs font-mono text-slate-400">
                    {branding.accentColor}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Upload Custom Company Logo
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="text-xs text-slate-400"
                />
                {branding.logoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setBranding({ ...branding, logoDataUrl: '' })}
                    className="text-xs text-rose-400 hover:underline font-semibold"
                  >
                    Remove Logo
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-800">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#00B4D8]" />
              <span>Service-Specific Proposal &amp; Warranty Templates</span>
            </h3>

            <select
              value={activeTemplate?.id || ''}
              onChange={(e) => setSelectedTplId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0F1E33] border border-slate-700 text-sm font-bold text-white"
            >
              {serviceTemplates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            {activeTemplate && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Default Scope Wording
                  </label>
                  <textarea
                    rows={2}
                    value={activeTemplate.scope}
                    onChange={(e) => updateTemplateField('scope', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#0F1E33] border border-slate-700 text-xs text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Exclusions
                  </label>
                  <textarea
                    rows={2}
                    value={activeTemplate.exclusions}
                    onChange={(e) => updateTemplateField('exclusions', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#0F1E33] border border-slate-700 text-xs text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Warranty &amp; Takedown Terms
                  </label>
                  <textarea
                    rows={2}
                    value={activeTemplate.warranty}
                    onChange={(e) => updateTemplateField('warranty', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#0F1E33] border border-slate-700 text-xs text-slate-200"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-xs font-extrabold text-slate-950 bg-[#00B4D8]"
            >
              Save &amp; Apply Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
