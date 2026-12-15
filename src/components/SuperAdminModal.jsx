import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Palette,
  FileText,
  Sparkles,
  Upload,
  Check,
  Wand2,
  PlayCircle,
  Mail,
  FolderCheck,
  Lock,
} from 'lucide-react';
import { THEME_PRESETS } from '../utils/themeEngine';
import { extractColorsFromLogo } from '../utils/colorExtractor';
import { getGmailConfig, saveGmailConfig } from '../services/gmailService';

export default function SuperAdminModal({
  isOpen,
  onClose,
  branding,
  setBranding,
  serviceTemplates,
  setServiceTemplates,
  onRerunTutorial,
}) {
  const [selectedTplId, setSelectedTplId] = useState(serviceTemplates[0]?.id || '');
  const [isExtracting, setIsExtracting] = useState(false);
  const [gmailCfg, setGmailCfg] = useState(() => getGmailConfig());
  const [gmailSavedMsg, setGmailSavedMsg] = useState(false);

  if (!isOpen) return null;

  const activeTemplate =
    serviceTemplates.find((t) => t.id === selectedTplId) || serviceTemplates[0];

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsExtracting(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result;
      const extracted = await extractColorsFromLogo(dataUrl);
      setBranding({
        ...branding,
        logoDataUrl: dataUrl,
        extractedSwatches: extracted.swatches,
        accentColor: extracted.suggestedAccent,
        secondaryColor: extracted.suggestedSecondary,
      });
      setIsExtracting(false);
    };
    reader.readAsDataURL(file);
  };

  const handleReExtractColors = async () => {
    if (!branding.logoDataUrl) return;
    setIsExtracting(true);
    const extracted = await extractColorsFromLogo(branding.logoDataUrl);
    setBranding({
      ...branding,
      extractedSwatches: extracted.swatches,
      accentColor: extracted.suggestedAccent,
      secondaryColor: extracted.suggestedSecondary,
    });
    setIsExtracting(false);
  };

  const applyPreset = (preset) => {
    setBranding({
      ...branding,
      bgColor: preset.bgColor,
      primaryColor: preset.primaryColor,
      cardColor: preset.cardColor,
      accentColor: preset.accentColor,
      secondaryColor: preset.secondaryColor,
    });
  };

  const updateTemplateField = (field, value) => {
    setServiceTemplates(
      serviceTemplates.map((t) =>
        t.id === activeTemplate.id ? { ...t, [field]: value } : t
      )
    );
  };

  const swatches = branding.extractedSwatches || ['#FFA500', '#E10600', '#11141B'];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-theme-surface text-slate-100 rounded-2xl shadow-2xl border border-white/15 w-full max-w-3xl max-h-[92vh] overflow-y-auto">
        <div className="px-5 py-4 bg-theme-bg border-b border-white/10 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-theme-accent" />
            <div>
              <h2 className="font-extrabold text-sm sm:text-base text-white">
                Brand Theme Studio &amp; Developer Controls
              </h2>
              <p className="text-[11px] text-slate-400">
                Upload any contractor logo to auto-extract colors, edit templates, or rerun the walkthrough
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Developer & Tutorial Walkthrough Banner */}
          <div className="p-3.5 rounded-2xl bg-theme-bg border border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={'./ntb-app-icon-color.jpeg'}
                alt="NTB Development"
                className="w-10 h-10 rounded-xl object-cover bg-theme-card border border-white/15"
              />
              <div>
                <p className="text-xs font-extrabold text-white">NTB Development</p>
                <p className="text-[11px] text-[#00D2FF]">
                  Web &amp; Software Engineering • NTB Enterprise LLC
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onRerunTutorial();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#00D2FF]/15 hover:bg-[#00D2FF]/25 border border-[#00D2FF]/35 text-xs font-extrabold text-[#00D2FF] transition"
            >
              <PlayCircle className="w-4 h-4" />
              <span>Rerun Setup Walkthrough</span>
            </button>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-theme-accent" />
              <span>1. Contractor Brand &amp; Smart Logo Color Extractor</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={branding.companyName}
                  onChange={(e) => setBranding({ ...branding, companyName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Owner / Primary User
                </label>
                <input
                  type="text"
                  value={branding.ownerName}
                  onChange={(e) => setBranding({ ...branding, ownerName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Monogram Initials (Fallback)
                </label>
                <input
                  type="text"
                  maxLength={3}
                  value={branding.logoText}
                  onChange={(e) => setBranding({ ...branding, logoText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm text-white uppercase"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-theme-card border border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {branding.logoDataUrl ? (
                    <img
                      src={branding.logoDataUrl}
                      alt="Uploaded Logo"
                      className="h-12 w-12 rounded-xl object-contain bg-white p-1 border border-white/20"
                    />
                  ) : (
                    <div
                      className="h-12 w-12 rounded-xl flex items-center justify-center font-black text-white text-base"
                      style={{
                        background: `linear-gradient(135deg, ${branding.accentColor}, ${branding.secondaryColor})`,
                      }}
                    >
                      {branding.logoText || 'VE'}
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-extrabold text-white">
                      {branding.logoDataUrl
                        ? 'Custom Logo Active'
                        : 'No Logo File Attached Yet (Using Brand Palette)'}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Upload a PNG/JPG/SVG logo to auto-detect and apply its brand colors
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold cursor-pointer hover:brightness-110 transition">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isExtracting ? 'Extracting...' : 'Upload Logo & Auto-Color'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>

                  {branding.logoDataUrl && (
                    <>
                      <button
                        type="button"
                        onClick={handleReExtractColors}
                        title="Re-extract colors from logo"
                        className="p-2 rounded-xl bg-theme-surface border border-white/10 text-theme-accent hover:brightness-125"
                      >
                        <Wand2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setBranding({ ...branding, logoDataUrl: '' })}
                        className="px-2.5 py-2 rounded-xl bg-rose-950/60 text-rose-300 text-xs font-bold hover:bg-rose-900/60"
                      >
                        Remove
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-theme-accent" />
                  Detected Brand Swatches (Click to set Primary Accent):
                </span>
                <div className="flex items-center gap-2">
                  {swatches.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setBranding({ ...branding, accentColor: hex })}
                      title={`Set Primary Accent to ${hex}`}
                      className="group flex items-center gap-1.5 px-2 py-1 rounded-lg bg-theme-surface border border-white/15 hover:border-white/40 transition"
                    >
                      <span
                        className="w-4 h-4 rounded-md border border-white/20"
                        style={{ backgroundColor: hex }}
                      />
                      <span className="text-[10px] font-mono text-slate-300">{hex}</span>
                      {branding.accentColor?.toUpperCase() === hex.toUpperCase() && (
                        <Check className="w-3 h-3 text-emerald-400" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-extrabold text-slate-300">
                2. Full Custom Color Controls (Pick Any Colors)
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {[
                  { key: 'accentColor', label: 'Primary Accent' },
                  { key: 'secondaryColor', label: 'Secondary Highlight' },
                  { key: 'bgColor', label: 'Canvas Background' },
                  { key: 'primaryColor', label: 'Header & Dock' },
                  { key: 'cardColor', label: 'Cards & Panels' },
                ].map((token) => (
                  <div
                    key={token.key}
                    className="p-2.5 rounded-xl bg-theme-card border border-white/10 space-y-1.5"
                  >
                    <span className="block text-[10px] font-bold text-slate-400">
                      {token.label}
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={branding[token.key] || '#000000'}
                        onChange={(e) =>
                          setBranding({ ...branding, [token.key]: e.target.value.toUpperCase() })
                        }
                        className="h-7 w-9 rounded cursor-pointer bg-transparent border border-white/20"
                      />
                      <span className="text-[10px] font-mono text-slate-200">
                        {branding[token.key]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-extrabold text-slate-300">
                3. One-Click Starter Theme Presets
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {THEME_PRESETS.map((preset) => {
                  const isCurrent =
                    branding.accentColor?.toUpperCase() === preset.accentColor.toUpperCase() &&
                    branding.primaryColor?.toUpperCase() === preset.primaryColor.toUpperCase();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
                        isCurrent
                          ? 'bg-theme-card border-theme-accent'
                          : 'bg-theme-bg border-white/10 hover:border-white/25'
                      }`}
                    >
                      <span className="text-[11px] font-bold text-slate-200 truncate">
                        {preset.name}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/20"
                          style={{ backgroundColor: preset.primaryColor }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/20"
                          style={{ backgroundColor: preset.accentColor }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/20"
                          style={{ backgroundColor: preset.secondaryColor }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-white/10">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-theme-accent" />
              <span>4. Service-Specific Proposal &amp; Warranty Templates</span>
            </h3>

            <select
              value={activeTemplate?.id || ''}
              onChange={(e) => setSelectedTplId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm font-bold text-white"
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
                    className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-xs text-slate-200"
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
                    className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-xs text-slate-200"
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
                    className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-xs text-slate-200"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Google Workspace Folder-Filtered Inbox Configuration (Testing & Live Mode Ready) */}
          <div className="space-y-3 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-[#00D2FF]" />
                <span>5. Google Workspace CRM Inbox (&ldquo;JobForge&rdquo; Folder Filter)</span>
              </h3>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-extrabold text-emerald-300">
                <Lock className="w-3 h-3" />
                Zero Client Secrets Exposed
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-theme-card border border-white/10 space-y-3">
              <p className="text-xs text-slate-300 leading-relaxed">
                JobForge creates and watches only a dedicated{' '}
                <strong className="text-white">&ldquo;{gmailCfg.labelName || 'JobForge'}&rdquo;</strong>{' '}
                folder label inside the contractor&apos;s Google Workspace account. Unlabeled personal
                or internal emails never enter the CRM.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Google Cloud OAuth 2.0 Web Client ID (Public)
                  </label>
                  <input
                    type="text"
                    value={gmailCfg.googleClientId || ''}
                    onChange={(e) =>
                      setGmailCfg({ ...gmailCfg, googleClientId: e.target.value })
                    }
                    placeholder="1234567890-abcdefg.apps.googleusercontent.com"
                    className="w-full px-3 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs font-mono text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1 flex items-center gap-1">
                    <FolderCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Gmail Folder Label
                  </label>
                  <input
                    type="text"
                    value={gmailCfg.labelName || 'JobForge'}
                    onChange={(e) => setGmailCfg({ ...gmailCfg, labelName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs font-bold text-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-slate-400">OAuth Stage:</span>
                  <select
                    value={gmailCfg.oauthMode || 'testing'}
                    onChange={(e) => setGmailCfg({ ...gmailCfg, oauthMode: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg bg-theme-surface border border-white/15 text-xs font-bold text-white"
                  >
                    <option value="testing">Testing Mode (Up to 100 Contractor Accounts • $0)</option>
                    <option value="production">Live Production Mode (Unlimited Verified SaaS)</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    saveGmailConfig(gmailCfg);
                    setGmailSavedMsg(true);
                    setTimeout(() => setGmailSavedMsg(false), 2500);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-[#00D2FF] text-slate-950 text-xs font-extrabold hover:brightness-110 transition"
                >
                  {gmailSavedMsg ? 'Saved Gmail Settings!' : 'Save Google Workspace Config'}
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-xs font-extrabold bg-theme-accent text-theme-accentText"
            >
              Save &amp; Apply Brand Theme
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
