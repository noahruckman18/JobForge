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
import { X, Zap, ShieldAlert } from 'lucide-react';
import { CUSTOMER_TYPES, LEAD_SOURCES } from '../data/seedData';

export default function QuickLeadModal({
  isOpen,
  onClose,
  customers,
  properties,
  serviceTemplates,
  onCreateLead,
}) {
  const todayStr = new Date().toISOString().split('T')[0];

  const [mode, setMode] = useState('new_customer');
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [selectedPropertyId, setSelectedPropertyId] = useState('');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [customerType, setCustomerType] = useState('Homeowner');
  const [leadSource, setLeadSource] = useState('Call / Text');
  const [address, setAddress] = useState('');

  const [title, setTitle] = useState('');
  const [serviceTemplateId, setServiceTemplateId] = useState(
    serviceTemplates[0]?.id || 'tpl-full-roof'
  );
  const [nextAction, setNextAction] = useState('Call back & schedule visit');
  const [nextActionDue, setNextActionDue] = useState(todayStr);
  const [isInsurance, setIsInsurance] = useState(false);
  const [insuranceClaimNum, setInsuranceClaimNum] = useState('');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const customerProps = properties.filter((p) => p.customerId === selectedCustomerId);

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreateLead({
      mode,
      selectedCustomerId,
      selectedPropertyId:
        mode === 'existing_customer' && selectedPropertyId !== 'new_prop'
          ? selectedPropertyId || customerProps[0]?.id
          : '',
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        customerType,
        leadSource,
      },
      address: address.trim(),
      job: {
        title: title.trim() || 'Roof / Exterior Inspection',
        serviceTemplateId,
        nextAction: nextAction.trim() || 'Follow up',
        nextActionDue,
        isInsurance,
        insuranceClaimNum: insuranceClaimNum.trim(),
        initialNote: notes.trim(),
      },
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-theme-surface text-slate-100 rounded-2xl shadow-2xl border border-white/15 w-full max-w-lg max-h-[92vh] overflow-y-auto">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between sticky top-0 bg-theme-surface/95 backdrop-blur-md z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-theme-accent text-theme-accentText">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-extrabold text-sm sm:text-base text-white">
                Quick Lead Capture
              </h2>
              <p className="text-[11px] text-slate-400">Log a phone or field inquiry in &lt;60s</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-theme-bg border border-white/10">
            <button
              type="button"
              onClick={() => setMode('new_customer')}
              className={`py-1.5 rounded-lg text-xs font-bold transition ${
                mode === 'new_customer'
                  ? 'bg-theme-accent text-theme-accentText'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              New Customer
            </button>
            <button
              type="button"
              onClick={() => setMode('existing_customer')}
              className={`py-1.5 rounded-lg text-xs font-bold transition ${
                mode === 'existing_customer'
                  ? 'bg-theme-accent text-theme-accentText'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Existing Customer
            </button>
          </div>

          {mode === 'new_customer' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Customer Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Jordan Miller"
                    className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm text-white focus:outline-none focus:border-theme-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Phone Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(555) 123-4567"
                    className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm text-white focus:outline-none focus:border-theme-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Property Street Address *
                </label>
                <input
                  required
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="1240 Oak St, Lafayette, IN"
                  className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm text-white focus:outline-none focus:border-theme-accent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Lead Source
                  </label>
                  <select
                    value={leadSource}
                    onChange={(e) => setLeadSource(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm text-white"
                  >
                    {LEAD_SOURCES.map((src) => (
                      <option key={src} value={src}>
                        {src}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Client Type
                  </label>
                  <select
                    value={customerType}
                    onChange={(e) => setCustomerType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm text-white"
                  >
                    {CUSTOMER_TYPES.map((ct) => (
                      <option key={ct} value={ct}>
                        {ct}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Select Customer *
                </label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => {
                    setSelectedCustomerId(e.target.value);
                    setSelectedPropertyId('');
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm text-white"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Property Address *
                </label>
                <select
                  value={selectedPropertyId || customerProps[0]?.id || 'new_prop'}
                  onChange={(e) => setSelectedPropertyId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm text-white"
                >
                  {customerProps.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.address}
                    </option>
                  ))}
                  <option value="new_prop">+ Add Another Property for This Customer</option>
                </select>
              </div>

              {(selectedPropertyId === 'new_prop' || customerProps.length === 0) && (
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    New Property Address *
                  </label>
                  <input
                    required
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="502 Walnut Ave, Lafayette, IN"
                    className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm text-white"
                  />
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Job Title / Service Needed *
              </label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Full Roof Replacement"
                className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Contract / Warranty Template
              </label>
              <select
                value={serviceTemplateId}
                onChange={(e) => setServiceTemplateId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm text-white"
              >
                {serviceTemplates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Next Action
              </label>
              <input
                type="text"
                value={nextAction}
                onChange={(e) => setNextAction(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={nextActionDue}
                onChange={(e) => setNextActionDue(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm text-white"
              />
            </div>
          </div>

          <div className="rounded-xl bg-theme-card p-3 border border-white/10 space-y-2">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={isInsurance}
                onChange={(e) => setIsInsurance(e.target.checked)}
              />
              <ShieldAlert className="w-4 h-4 text-purple-400" />
              <span>Insurance Claim Involved</span>
            </label>
            {isInsurance && (
              <input
                type="text"
                value={insuranceClaimNum}
                onChange={(e) => setInsuranceClaimNum(e.target.value)}
                placeholder="Claim # (optional)"
                className="w-full px-3 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs text-white"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Quick Call / Site Note (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Steep front slope, dog in backyard, call after 4pm..."
              className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-sm text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-extrabold bg-theme-accent text-theme-accentText shadow-md hover:brightness-110 transition"
            >
              Save Lead to Pipeline
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
