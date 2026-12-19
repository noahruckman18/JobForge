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
  Palette,
  FileText,
  Mail,
  PlayCircle,
  Upload,
  Check,
  Wand2,
  Sparkles,
  FolderCheck,
  Lock,
  ShieldCheck,
  Download,
  RotateCcw,
  Sun,
  Moon,
  Monitor,
  BookOpen,
  Plus,
  Trash2,
} from 'lucide-react';
import { THEME_PRESETS } from '../utils/themeEngine';
import { extractColorsFromLogo } from '../utils/colorExtractor';
import { getGmailConfig, saveGmailConfig } from '../services/gmailService';

const TABS = [
  { id: 'brand', label: 'Brand & Theme', icon: Palette, desc: 'Logo, colors & presets' },
  { id: 'templates', label: 'Proposal Templates', icon: FileText, desc: 'Scope, exclusions & warranties' },
  { id: 'pricebook', label: 'Pricebook Catalog', icon: BookOpen, desc: 'Reusable quote line items' },
  { id: 'gmail', label: 'Google Workspace Inbox', icon: Mail, desc: 'JobForge folder OAuth sync' },
  { id: 'system', label: 'System & Walkthrough', icon: PlayCircle, desc: 'Tour, backups & reset' },
];

export default function SettingsPageView({
  branding,
  setBranding,
  serviceTemplates,
  setServiceTemplates,
  pricebook = [],
  setPricebook,
  onRerunTutorial,
  onExportBackup,
  onResetDemo,
  onBackToWorkspace,
  tourTab,
}) {
  const [activeTab, setActiveTab] = useState(tourTab || 'brand');
  React.useEffect(() => { if (tourTab) setActiveTab(tourTab); }, [tourTab]);
  const [selectedTplId, setSelectedTplId] = useState(serviceTemplates[0]?.id || '');
  const [isExtracting, setIsExtracting] = useState(false);
  const [gmailCfg, setGmailCfg] = useState(() => getGmailConfig());
  const [gmailSavedMsg, setGmailSavedMsg] = useState(false);
  const [brandSavedMsg, setBrandSavedMsg] = useState(false);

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
    <div className="min-h-screen bg-theme-bg text-slate-100 flex flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-theme-surface/95 backdrop-blur-xl border-b border-white/10 px-4 sm:px-6 py-3.5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-theme-card border border-theme-accent/40 flex items-center justify-center text-theme-accent">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-black text-white">
                Workspace Settings — {branding.companyName}
              </h1>
              <p className="text-[11px] text-slate-400">
                Manage branding, proposal templates, Google Workspace email sync, and system preferences
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToWorkspace}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-theme-card hover:brightness-125 border border-white/15 text-xs font-extrabold text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-theme-accent" />
            <span>Back to CRM Workspace</span>
          </button>
        </div>
      </header>

      {/* Main Content Layout: Sidebar Tabs + Settings Panel */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
        {/* Left Navigation Column */}
        <nav data-tour="settings-nav" className="md:col-span-1 space-y-1.5 bg-theme-surface border border-white/10 rounded-2xl p-2.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full text-left px-3.5 py-3 rounded-xl transition flex items-start gap-3 ${
                  active
                    ? 'bg-theme-card text-theme-accent ring-1 ring-theme-accent/50'
                    : 'text-slate-300 hover:bg-theme-card/50 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <span className="block text-xs font-extrabold truncate">{tab.label}</span>
                  <span className="block text-[10px] text-slate-400 truncate mt-0.5">
                    {tab.desc}
                  </span>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Right Settings Content Area */}
        <div data-tour="settings-panel" className="md:col-span-3 space-y-6">
          {/* TAB 1: BRAND & THEME */}
          {activeTab === 'brand' && (
            <div className="rounded-2xl bg-theme-surface border border-white/10 p-5 sm:p-6 space-y-6">
              <div>
                <h2 className="text-base font-black text-white">Brand Identity &amp; Theme Engine</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Upload any contractor logo to automatically extract colors and skin the entire CRM.
                </p>
              </div>

              {/* Light / Dark / System Mode Switcher */}
              <div className="p-4 rounded-2xl bg-theme-card border border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold text-white">Appearance Mode</p>
                  <p className="text-[11px] text-slate-400">
                    Choose Dark, Light (great for bright outdoor sunlight), or follow your System setting
                  </p>
                </div>
                <div className="inline-flex items-center p-1 rounded-xl bg-theme-surface border border-white/10 gap-1">
                  {[
                    { id: 'light', label: 'Light', icon: Sun },
                    { id: 'dark', label: 'Dark', icon: Moon },
                    { id: 'system', label: 'System', icon: Monitor },
                  ].map((m) => {
                    const MIcon = m.icon;
                    const active = (branding.colorMode || 'dark') === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setBranding({ ...branding, colorMode: m.id })}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                          active
                            ? 'bg-theme-accent text-theme-accentText'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <MIcon className="w-3.5 h-3.5" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Minimum Target Profit Margin Alert */}
              <div className="p-4 rounded-2xl bg-theme-card border border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold text-white">Minimum Net Margin Guardrail (%)</p>
                  <p className="text-[11px] text-slate-400">
                    Profit Calculator highlights quotes in amber/red when net margin drops below this threshold
                  </p>
                </div>
                <input
                  type="number"
                  min="0"
                  max="90"
                  value={branding.minMarginPct ?? 25}
                  onChange={(e) =>
                    setBranding({ ...branding, minMarginPct: Number(e.target.value) })
                  }
                  className="w-24 px-3 py-2 rounded-xl bg-theme-surface border border-white/15 text-sm font-extrabold text-white text-center"
                />
              </div>

              {/* Google Review Link & Custom Fields Builder */}
              <div className="p-4 rounded-2xl bg-theme-card border border-white/10 space-y-3">
                <div>
                  <p className="text-xs font-extrabold text-white">Google Review Link (Used on Closed Jobs)</p>
                  <input
                    type="url"
                    value={branding.googleReviewUrl || ''}
                    onChange={(e) => setBranding({ ...branding, googleReviewUrl: e.target.value })}
                    placeholder="https://g.page/r/your-business/review"
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
                  />
                </div>
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <p className="text-xs font-extrabold text-white">Custom Job Fields (Appear on Every Job Inspector)</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(branding.customFieldDefs || []).map((cf, idx) => (
                      <input
                        key={cf.id}
                        type="text"
                        value={cf.label}
                        onChange={(e) => {
                          const next = [...(branding.customFieldDefs || [])];
                          next[idx] = { ...cf, label: e.target.value };
                          setBranding({ ...branding, customFieldDefs: next });
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs font-bold text-white"
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Company Name</label>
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

              {/* Logo Upload & Swatches */}
              <div className="p-4 rounded-2xl bg-theme-card border border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {branding.logoDataUrl ? (
                      <img
                        src={branding.logoDataUrl}
                        alt="Uploaded Logo"
                        className="h-14 w-14 rounded-xl object-contain bg-white p-1 border border-white/20"
                      />
                    ) : (
                      <div
                        className="h-14 w-14 rounded-xl flex items-center justify-center font-black text-white text-lg"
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
                        PNG, JPG, or SVG — colors auto-extract immediately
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
                    Detected Brand Swatches:
                  </span>
                  <div className="flex items-center gap-2 flex-wrap">
                    {swatches.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setBranding({ ...branding, accentColor: hex })}
                        className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-theme-surface border border-white/15 hover:border-white/40 transition"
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

              {/* Custom Color Pickers */}
              <div className="space-y-2.5">
                <label className="block text-xs font-extrabold text-slate-300">
                  Custom Color Tokens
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
                            setBranding({
                              ...branding,
                              [token.key]: e.target.value.toUpperCase(),
                            })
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

              {/* Starter Presets */}
              <div className="space-y-2">
                <span className="block text-xs font-extrabold text-slate-300">
                  One-Click Starter Theme Presets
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
                        className={`p-3 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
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

              <div className="flex justify-end pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setBrandSavedMsg(true);
                    setTimeout(() => setBrandSavedMsg(false), 2000);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold"
                >
                  {brandSavedMsg ? 'Theme Applied!' : 'Changes Apply Automatically'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: PROPOSAL TEMPLATES */}
          {activeTab === 'templates' && (
            <div className="rounded-2xl bg-theme-surface border border-white/10 p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="text-base font-black text-white">
                  Service-Specific Proposal &amp; Warranty Templates
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Default scope wording, exclusions, and warranty terms used on customer proposals.
                </p>
              </div>

              <select
                value={activeTemplate?.id || ''}
                onChange={(e) => setSelectedTplId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-theme-card border border-white/10 text-sm font-bold text-white"
              >
                {serviceTemplates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>

              {activeTemplate && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Default Scope Wording
                    </label>
                    <textarea
                      rows={4}
                      value={activeTemplate.scope}
                      onChange={(e) => updateTemplateField('scope', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-theme-card border border-white/10 text-xs text-slate-200 leading-relaxed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Exclusions
                    </label>
                    <textarea
                      rows={3}
                      value={activeTemplate.exclusions}
                      onChange={(e) => updateTemplateField('exclusions', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-theme-card border border-white/10 text-xs text-slate-200 leading-relaxed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Warranty &amp; Takedown Terms
                    </label>
                    <textarea
                      rows={3}
                      value={activeTemplate.warranty}
                      onChange={(e) => updateTemplateField('warranty', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-theme-card border border-white/10 text-xs text-slate-200 leading-relaxed"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: PRICEBOOK CATALOG */}
          {activeTab === 'pricebook' && (
            <div className="rounded-2xl bg-theme-surface border border-white/10 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-black text-white">Reusable Line-Item Pricebook</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Save common roofing/exterior items here to drop them into any quote in one click.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = [
                      ...pricebook,
                      {
                        id: `pb-${Date.now()}`,
                        description: 'New Catalog Item',
                        unit: 'square',
                        quantity: 1,
                        wastePct: 10,
                        materialCost: 100,
                        subLaborCost: 75,
                        sellingPrice: 400,
                      },
                    ];
                    if (setPricebook) setPricebook(next);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Pricebook Item</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {pricebook.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-theme-card border border-white/10 grid grid-cols-1 sm:grid-cols-6 gap-2 items-center text-xs"
                  >
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) =>
                        setPricebook(
                          pricebook.map((p) =>
                            p.id === item.id ? { ...p, description: e.target.value } : p
                          )
                        )
                      }
                      className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-theme-surface border border-white/10 font-bold text-white"
                    />
                    <select
                      value={item.unit}
                      onChange={(e) =>
                        setPricebook(
                          pricebook.map((p) =>
                            p.id === item.id ? { ...p, unit: e.target.value } : p
                          )
                        )
                      }
                      className="px-2 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-white"
                    >
                      <option value="square">Square</option>
                      <option value="linear_foot">Linear Ft</option>
                      <option value="flat">Flat</option>
                    </select>
                    <input
                      type="number"
                      value={item.materialCost}
                      onChange={(e) =>
                        setPricebook(
                          pricebook.map((p) =>
                            p.id === item.id ? { ...p, materialCost: Number(e.target.value) } : p
                          )
                        )
                      }
                      placeholder="Mat $"
                      className="px-2 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-white"
                    />
                    <input
                      type="number"
                      value={item.sellingPrice}
                      onChange={(e) =>
                        setPricebook(
                          pricebook.map((p) =>
                            p.id === item.id ? { ...p, sellingPrice: Number(e.target.value) } : p
                          )
                        )
                      }
                      placeholder="Sell $"
                      className="px-2 py-1.5 rounded-lg bg-theme-surface border border-theme-accent font-bold text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setPricebook(pricebook.filter((p) => p.id !== item.id))}
                      className="p-1.5 text-slate-400 hover:text-rose-400 justify-self-end"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: GOOGLE WORKSPACE INBOX */}
          {activeTab === 'gmail' && (
            <div className="rounded-2xl bg-theme-surface border border-white/10 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-black text-white">
                    Google Workspace CRM Inbox
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Label-scoped integration — only reads emails assigned to your dedicated{' '}
                    <strong className="text-white">{gmailCfg.labelName || 'JobForge'}</strong> folder.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-extrabold text-emerald-300">
                  <Lock className="w-3 h-3" />
                  Zero Client Secrets Exposed
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Google Cloud OAuth 2.0 Web Client ID (Public)
                  </label>
                  <input
                    type="text"
                    value={gmailCfg.googleClientId || ''}
                    onChange={(e) =>
                      setGmailCfg({ ...gmailCfg, googleClientId: e.target.value })
                    }
                    placeholder="1234567890-abcdefg.apps.googleusercontent.com"
                    className="w-full px-3 py-2.5 rounded-xl bg-theme-card border border-white/10 text-xs font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center gap-1">
                    <FolderCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Gmail Folder Label
                  </label>
                  <input
                    type="text"
                    value={gmailCfg.labelName || 'JobForge'}
                    onChange={(e) => setGmailCfg({ ...gmailCfg, labelName: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-theme-card border border-white/10 text-xs font-bold text-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-slate-400">OAuth Stage:</span>
                  <select
                    value={gmailCfg.oauthMode || 'testing'}
                    onChange={(e) => setGmailCfg({ ...gmailCfg, oauthMode: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-theme-card border border-white/15 text-xs font-bold text-white"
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
                  className="px-5 py-2.5 rounded-xl bg-[#00D2FF] text-slate-950 text-xs font-extrabold hover:brightness-110 transition"
                >
                  {gmailSavedMsg ? 'Saved Gmail Settings!' : 'Save Google Workspace Config'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: SYSTEM & WALKTHROUGH */}
          {activeTab === 'system' && (
            <div className="rounded-2xl bg-theme-surface border border-white/10 p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="text-base font-black text-white">System, Data &amp; Walkthrough</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Rerun the onboarding tour, export a local JSON backup, or reset demo data.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onBackToWorkspace();
                    onRerunTutorial();
                  }}
                  className="p-4 rounded-2xl bg-theme-card border border-[#00D2FF]/30 hover:border-[#00D2FF] text-left space-y-2 transition"
                >
                  <PlayCircle className="w-5 h-5 text-[#00D2FF]" />
                  <div>
                    <p className="text-xs font-extrabold text-white">Rerun Walkthrough</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Replay the full interactive spotlight tour
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onExportBackup}
                  className="p-4 rounded-2xl bg-theme-card border border-white/10 hover:border-white/30 text-left space-y-2 transition"
                >
                  <Download className="w-5 h-5 text-emerald-400" />
                  <div>
                    <p className="text-xs font-extrabold text-white">Export JSON Backup</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Download all jobs &amp; estimates
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onResetDemo}
                  className="p-4 rounded-2xl bg-rose-950/30 border border-rose-500/30 hover:border-rose-400 text-left space-y-2 transition"
                >
                  <RotateCcw className="w-5 h-5 text-rose-400" />
                  <div>
                    <p className="text-xs font-extrabold text-rose-200">Reset Demo Data</p>
                    <p className="text-[11px] text-rose-300/70 mt-0.5">
                      Restore sample jobs &amp; theme
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
