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
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto">
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-bold text-sm sm:text-base">
                Developer White-Label & Template Controls
              </h2>
              <p className="text-[11px] text-slate-300">
                Admin-locked branding, colors, and service warranty templates
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Brand Identity & Custom Colors */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-orange-600" />
              <span>Contractor Brand Identity & Colors</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={branding.companyName}
                  onChange={(e) => setBranding({ ...branding, companyName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Owner / Primary User Name
                </label>
                <input
                  type="text"
                  value={branding.ownerName}
                  onChange={(e) => setBranding({ ...branding, ownerName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Primary Header Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={branding.primaryColor}
                    onChange={(e) =>
                      setBranding({ ...branding, primaryColor: e.target.value })
                    }
                    className="h-9 w-12 rounded border border-slate-300 cursor-pointer"
                  />
                  <span className="text-xs font-mono text-slate-600">
                    {branding.primaryColor}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Accent / Button Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={branding.accentColor}
                    onChange={(e) =>
                      setBranding({ ...branding, accentColor: e.target.value })
                    }
                    className="h-9 w-12 rounded border border-slate-300 cursor-pointer"
                  />
                  <span className="text-xs font-mono text-slate-600">
                    {branding.accentColor}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Upload Custom Company Logo
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="text-xs text-slate-600"
                />
                {branding.logoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setBranding({ ...branding, logoDataUrl: '' })}
                    className="text-xs text-rose-600 hover:underline"
                  >
                    Remove Logo
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Service Warranty & Disclaimer Templates */}
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-orange-600" />
              <span>Service-Specific Proposal & Warranty Templates</span>
            </h3>

            <select
              value={activeTemplate?.id || ''}
              onChange={(e) => setSelectedTplId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-semibold bg-slate-50"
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Default Scope Wording
                  </label>
                  <textarea
                    rows={2}
                    value={activeTemplate.scope}
                    onChange={(e) => updateTemplateField('scope', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Exclusions
                  </label>
                  <textarea
                    rows={2}
                    value={activeTemplate.exclusions}
                    onChange={(e) => updateTemplateField('exclusions', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Warranty & Takedown Terms
                  </label>
                  <textarea
                    rows={2}
                    value={activeTemplate.warranty}
                    onChange={(e) => updateTemplateField('warranty', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-lg text-xs font-bold text-white bg-slate-900"
            >
              Save & Apply Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
