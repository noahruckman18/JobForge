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
  Plus,
  Trash2,
  PenTool,
  CheckCircle2,
  DollarSign,
  Receipt,
  FilePlus2,
  Printer,
  TrendingUp,
  Package,
  Copy,
  Check,
} from 'lucide-react';
import SignaturePad from './SignaturePad';
import { calculateJobFinancials } from '../services/dataAdapter';
import { EXPENSE_CATEGORIES } from '../data/seedData';

export default function EstimatorModal({
  job,
  customer,
  property,
  serviceTemplates,
  branding,
  onClose,
  onUpdateJob,
  tourTab,
}) {
  const [subTab, setSubTab] = useState(tourTab || 'calculator');
  React.useEffect(() => { if (tourTab) setSubTab(tourTab); }, [tourTab]);
  const [signerName, setSignerName] = useState(customer?.name || '');
  const [sigDataUrl, setSigDataUrl] = useState(job?.estimate?.signatureDataUrl || '');
  const [poCopied, setPoCopied] = useState(false);

  const [coDesc, setCoDesc] = useState('');
  const [coAmount, setCoAmount] = useState('');

  const [expVendor, setExpVendor] = useState('');
  const [expCategory, setExpCategory] = useState('Materials');
  const [expAmount, setExpAmount] = useState('');
  const [expNotes, setExpNotes] = useState('');

  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('Check');
  const [payCheckNum, setPayCheckNum] = useState('');
  const [payDate, setPayDate] = useState(new Date().toISOString().split('T')[0]);

  if (!job) return null;

  const est = job.estimate || {
    items: [],
    overheadPct: 10,
    hasUpgradeOption: false,
    upgradeLabel: '',
    upgradePriceDelta: 0,
    selectedOption: 'standard',
    depositPct: 40,
    signed: false,
    changeOrders: [],
  };

  const template =
    serviceTemplates.find((t) => t.id === job.serviceTemplateId) || serviceTemplates[0];
  const fin = calculateJobFinancials(job);

  const updateEstimate = (patch) => {
    onUpdateJob(job.id, { estimate: { ...est, ...patch } });
  };

  const handleAddLineItem = () => {
    const newItem = {
      id: `ei-${Date.now()}`,
      description: 'New Roofing / Exterior Line Item',
      unit: 'square',
      quantity: 10,
      wastePct: 10,
      materialCost: 1200,
      subLaborCost: 900,
      sellingPrice: 4200,
    };
    updateEstimate({ items: [...(est.items || []), newItem] });
  };

  const handleUpdateLineItem = (itemId, field, value) => {
    const updated = (est.items || []).map((item) =>
      item.id === itemId ? { ...item, [field]: value } : item
    );
    updateEstimate({ items: updated });
  };

  const handleRemoveLineItem = (itemId) => {
    updateEstimate({ items: (est.items || []).filter((i) => i.id !== itemId) });
  };

  const handleSignProposal = (e) => {
    e.preventDefault();
    if (!signerName.trim()) return;
    const signedPatch = {
      ...est,
      signed: true,
      signedBy: signerName.trim(),
      signedAt: new Date().toISOString().split('T')[0],
      signatureDataUrl: sigDataUrl,
    };
    onUpdateJob(job.id, {
      estimate: signedPatch,
      ...(job.stage === 'Estimate Sent' || job.stage === 'Estimate Needed'
        ? { stage: 'Approved' }
        : {}),
    });
  };

  const handleAddChangeOrder = (e) => {
    e.preventDefault();
    if (!coDesc.trim() || !coAmount) return;
    const newCo = {
      id: `co-${Date.now()}`,
      description: coDesc.trim(),
      amount: Number(coAmount),
      approved: true,
      approvedAt: new Date().toISOString().split('T')[0],
    };
    updateEstimate({ changeOrders: [...(est.changeOrders || []), newCo] });
    setCoDesc('');
    setCoAmount('');
  };

  const handleAddActualExpense = (e) => {
    e.preventDefault();
    if (!expVendor.trim() || !expAmount) return;
    const newExp = {
      id: `exp-${Date.now()}`,
      vendor: expVendor.trim(),
      category: expCategory,
      amount: Number(expAmount),
      date: new Date().toISOString().split('T')[0],
      notes: expNotes.trim(),
    };
    onUpdateJob(job.id, {
      actualExpenses: [...(job.actualExpenses || []), newExp],
    });
    setExpVendor('');
    setExpAmount('');
    setExpNotes('');
  };

  const handleRemoveActualExpense = (expId) => {
    onUpdateJob(job.id, {
      actualExpenses: (job.actualExpenses || []).filter((x) => x.id !== expId),
    });
  };

  const handleRecordPayment = (e) => {
    e.preventDefault();
    const amt = Number(payAmount);
    if (!amt || amt <= 0) return;
    const newPayment = {
      id: `pay-${Date.now()}`,
      amount: amt,
      method: payMethod,
      checkNumber: payMethod === 'Check' ? payCheckNum.trim() : '',
      date: payDate,
    };
    const updatedPayments = [...(job.payments || []), newPayment];
    const newPaidTotal = updatedPayments.reduce((s, p) => s + Number(p.amount), 0);
    const isNowPaidInFull = fin.contractTotal > 0 && newPaidTotal >= fin.contractTotal;

    onUpdateJob(job.id, {
      payments: updatedPayments,
      depositChecked: true,
      ...(isNowPaidInFull ? { stage: 'Paid & Closed' } : {}),
    });
    setPayAmount('');
    setPayCheckNum('');
  };

  const depositDollar = Math.round(fin.contractTotal * (Number(est.depositPct || 0) / 100));

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4">
      <div data-tour="estimator-modal" className="bg-theme-surface text-slate-100 w-full h-full sm:h-auto sm:max-h-[94vh] sm:max-w-5xl sm:rounded-2xl shadow-2xl border border-white/15 flex flex-col overflow-hidden">
        <div className="px-4 sm:px-6 py-4 bg-theme-surface text-white flex items-center justify-between border-b border-white/10 shrink-0 no-print">
          <div>
            <h2 className="font-extrabold text-base sm:text-lg">
              {job.title} — Estimate, Proposal &amp; Job Costing
            </h2>
            <p className="text-xs text-slate-400">
              {customer?.name} • {property?.address}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div data-tour="estimator-tabs" className="flex border-b border-white/10 bg-theme-bg px-4 shrink-0 overflow-x-auto no-print">
          {[
            { id: 'calculator', label: '1. Profit Calculator' },
            { id: 'proposal', label: '2. Branded Proposal & PDF' },
            { id: 'costing', label: `3. Actual Job Costs (${(job.actualExpenses || []).length})` },
            { id: 'po', label: '4. Material PO' },
            { id: 'invoice', label: '5. Change Orders & Payments' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`px-4 py-3 text-xs font-bold border-b-2 whitespace-nowrap transition ${
                subTab === t.id
                  ? 'border-theme-accent text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {subTab === 'calculator' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-theme-card p-4 rounded-2xl border border-white/10">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Service Terms Template
                  </label>
                  <select
                    value={job.serviceTemplateId}
                    onChange={(e) => {
                      const tpl = serviceTemplates.find((x) => x.id === e.target.value);
                      onUpdateJob(job.id, {
                        serviceTemplateId: e.target.value,
                        estimate: {
                          ...est,
                          depositPct: tpl ? tpl.defaultDepositPct : est.depositPct,
                        },
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs font-bold text-white"
                  >
                    {serviceTemplates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Deposit Split (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={est.depositPct ?? 40}
                    onChange={(e) => updateEstimate({ depositPct: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Overhead Allocation (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={est.overheadPct ?? 10}
                    onChange={(e) => updateEstimate({ overheadPct: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                    Internal Job Costing &amp; Unit Pricing (Only You See Costs)
                  </h3>
                  <button
                    onClick={handleAddLineItem}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-theme-accent text-theme-accentText"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Line Item
                  </button>
                </div>

                {(est.items || []).map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl border border-white/10 bg-theme-card space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) =>
                          handleUpdateLineItem(item.id, 'description', e.target.value)
                        }
                        className="flex-1 px-3 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs font-bold text-white"
                        placeholder="Scope item description..."
                      />
                      <button
                        onClick={() => handleRemoveLineItem(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400">
                          Unit Type
                        </label>
                        <select
                          value={item.unit}
                          onChange={(e) =>
                            handleUpdateLineItem(item.id, 'unit', e.target.value)
                          }
                          className="w-full px-2 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-white"
                        >
                          <option value="square">Per Square</option>
                          <option value="linear_foot">Linear Ft</option>
                          <option value="flat">Flat Rate</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400">
                          Qty
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          value={item.quantity}
                          onChange={(e) =>
                            handleUpdateLineItem(item.id, 'quantity', Number(e.target.value))
                          }
                          className="w-full px-2 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400">
                          Waste %
                        </label>
                        <input
                          type="number"
                          value={item.wastePct}
                          onChange={(e) =>
                            handleUpdateLineItem(item.id, 'wastePct', Number(e.target.value))
                          }
                          className="w-full px-2 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400">
                          Material ($)
                        </label>
                        <input
                          type="number"
                          value={item.materialCost}
                          onChange={(e) =>
                            handleUpdateLineItem(
                              item.id,
                              'materialCost',
                              Number(e.target.value)
                            )
                          }
                          className="w-full px-2 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400">
                          Sub Labor ($)
                        </label>
                        <input
                          type="number"
                          value={item.subLaborCost}
                          onChange={(e) =>
                            handleUpdateLineItem(
                              item.id,
                              'subLaborCost',
                              Number(e.target.value)
                            )
                          }
                          className="w-full px-2 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-extrabold text-theme-accent">
                          Selling Price ($)
                        </label>
                        <input
                          type="number"
                          value={item.sellingPrice}
                          onChange={(e) =>
                            handleUpdateLineItem(
                              item.id,
                              'sellingPrice',
                              Number(e.target.value)
                            )
                          }
                          className="w-full px-2 py-1.5 rounded-lg bg-theme-surface border border-theme-accent font-extrabold text-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-theme-card border border-white/10 space-y-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(est.hasUpgradeOption)}
                    onChange={(e) => updateEstimate({ hasUpgradeOption: e.target.checked })}
                  />
                  <span>Include Optional Upgrade Choice on Customer Proposal</span>
                </label>
                {est.hasUpgradeOption && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    <input
                      type="text"
                      value={est.upgradeLabel || ''}
                      onChange={(e) => updateEstimate({ upgradeLabel: e.target.value })}
                      placeholder="e.g. Class 4 Impact-Resistant Shingle Upgrade"
                      className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs text-white"
                    />
                    <input
                      type="number"
                      value={est.upgradePriceDelta || 0}
                      onChange={(e) =>
                        updateEstimate({ upgradePriceDelta: Number(e.target.value) })
                      }
                      placeholder="Upgrade +$ Price"
                      className="px-3 py-1.5 rounded-lg bg-theme-surface border border-white/10 text-xs text-white"
                    />
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-theme-bg border border-theme-accent/40 p-4 grid grid-cols-2 sm:grid-cols-5 gap-3 items-center">
                <div>
                  <p className="text-[11px] text-slate-400">Customer Price</p>
                  <p className="text-base font-extrabold text-white">
                    ${fin.contractTotal.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Materials + Labor</p>
                  <p className="text-sm font-semibold text-slate-200">
                    -${fin.estimatedDirectCost.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Overhead ({est.overheadPct}%)</p>
                  <p className="text-sm font-semibold text-slate-200">
                    -${fin.overheadAmount.toLocaleString()}
                  </p>
                </div>
                <div className="col-span-2 sm:text-right">
                  <p className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-wider">
                    Expected Net Profit
                  </p>
                  <p className="text-xl font-black text-emerald-400">
                    ${fin.netProfit.toLocaleString()} ({fin.marginPct}%)
                  </p>
                </div>
              </div>
            </>
          )}

          {subTab === 'proposal' && (
            <div className="space-y-4">
              <div className="max-w-2xl mx-auto flex items-center justify-between no-print">
                <span className="text-xs text-slate-400">
                  Customer-facing proposal (internal costs hidden)
                </span>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold shadow-md hover:brightness-110 transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save as PDF</span>
                </button>
              </div>

              <div
                id="printable-proposal-sheet"
                className="max-w-2xl mx-auto rounded-2xl p-5 sm:p-8 bg-white text-slate-900 shadow-xl space-y-5"
              >
                <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                  <div className="flex items-center gap-3">
                    {branding.logoDataUrl ? (
                      <img
                        src={branding.logoDataUrl}
                        alt={branding.companyName}
                        className="h-12 w-12 object-contain"
                      />
                    ) : (
                      <div
                        className="h-12 w-12 rounded-xl flex items-center justify-center font-black text-white text-lg"
                        style={{
                          background: `linear-gradient(135deg, ${branding.accentColor}, ${branding.secondaryColor})`,
                        }}
                      >
                        {branding.logoText}
                      </div>
                    )}
                    <div>
                      <h3 className="font-black text-lg text-slate-900">
                        {branding.companyName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {branding.phone} • {branding.email}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      Proposal
                    </span>
                    <p className="text-sm font-extrabold text-slate-900">
                      #{job.id.toUpperCase()}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="font-extrabold text-[10px] text-slate-400 uppercase">
                      Prepared For
                    </p>
                    <p className="font-bold text-slate-900 text-sm mt-0.5">{customer?.name}</p>
                    <p className="text-slate-600">{property?.address}</p>
                    <p className="text-slate-600">{customer?.phone}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-[10px] text-slate-400 uppercase">Project</p>
                    <p className="font-bold text-slate-900 text-sm mt-0.5">{job.title}</p>
                    <p className="text-slate-600">{template?.name}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-extrabold uppercase text-slate-700">Scope of Work</h4>
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl">
                    {template?.scope}
                  </p>
                </div>

                <div className="border-t border-b border-slate-200 py-3.5 space-y-2">
                  {(est.items || []).map((item) => (
                    <div key={item.id} className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-800">{item.description}</span>
                      <span className="font-extrabold text-slate-900">
                        ${Number(item.sellingPrice).toLocaleString()}
                      </span>
                    </div>
                  ))}

                  {est.hasUpgradeOption && (
                    <div className="pt-2 space-y-1.5">
                      <p className="text-[10px] font-extrabold text-slate-500 uppercase">
                        Select Package Option:
                      </p>
                      <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 text-xs cursor-pointer">
                        <span className="flex items-center gap-2 font-bold">
                          <input
                            type="radio"
                            checked={est.selectedOption !== 'upgrade'}
                            onChange={() => updateEstimate({ selectedOption: 'standard' })}
                          />
                          Standard Package
                        </span>
                        <span className="font-extrabold">${fin.baseSelling.toLocaleString()}</span>
                      </label>
                      <label className="flex items-center justify-between p-2.5 rounded-xl border border-amber-300 bg-amber-50/40 text-xs cursor-pointer">
                        <span className="flex items-center gap-2 font-bold">
                          <input
                            type="radio"
                            checked={est.selectedOption === 'upgrade'}
                            onChange={() => updateEstimate({ selectedOption: 'upgrade' })}
                          />
                          {est.upgradeLabel || 'Premium Upgrade'}
                        </span>
                        <span className="font-extrabold">
                          +${Number(est.upgradePriceDelta || 0).toLocaleString()}
                        </span>
                      </label>
                    </div>
                  )}

                  <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-black">
                    <span>Total Investment</span>
                    <span>${fin.contractTotal.toLocaleString()}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Payment Schedule: <strong>{est.depositPct}% Deposit</strong> ($
                    {depositDollar.toLocaleString()}) upon approval • Balance due upon completion.
                  </p>
                </div>

                <div className="space-y-2 text-[11px] text-slate-600">
                  <p>
                    <strong>Exclusions:</strong> {template?.exclusions}
                  </p>
                  <p>
                    <strong>Unforeseen / Extra Work:</strong> {template?.extraWorkTerms}
                  </p>
                  <p>
                    <strong>Warranty:</strong> {template?.warranty}
                  </p>
                </div>

                {est.signed ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                    <div className="flex items-center gap-2.5 text-emerald-900">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      <div>
                        <p className="text-xs font-extrabold">
                          Digitally Signed by {est.signedBy}
                        </p>
                        <p className="text-[11px] text-emerald-700">Date: {est.signedAt}</p>
                      </div>
                    </div>
                    {est.signatureDataUrl && (
                      <img
                        src={est.signatureDataUrl}
                        alt="Customer Signature"
                        className="h-12 bg-white px-2 py-1 rounded-lg border border-emerald-200 object-contain"
                      />
                    )}
                  </div>
                ) : (
                  <form
                    onSubmit={handleSignProposal}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-300 space-y-3 no-print"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                      <PenTool className="w-4 h-4" style={{ color: branding.secondaryColor }} />
                      <span>Customer Digital Acceptance (Sign On-Site or via Link)</span>
                    </div>
                    <SignaturePad onChange={setSigDataUrl} existingDataUrl={sigDataUrl} />
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        required
                        type="text"
                        value={signerName}
                        onChange={(e) => setSignerName(e.target.value)}
                        placeholder="Type full legal name to sign..."
                        className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm italic font-serif bg-white"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl text-xs font-extrabold bg-theme-accent text-theme-accentText"
                      >
                        Accept &amp; Sign Proposal
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}

          {subTab === 'costing' && (
            <div className="space-y-5">
              {/* Estimated vs Real Profit Comparison Card */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-theme-card border border-white/10">
                  <p className="text-[10px] font-bold uppercase text-slate-400">
                    Estimated Direct Costs
                  </p>
                  <p className="text-lg font-extrabold text-white mt-0.5">
                    ${fin.estimatedDirectCost.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Est. Net Profit: ${fin.netProfit.toLocaleString()} ({fin.marginPct}%)
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-theme-card border border-white/10">
                  <p className="text-[10px] font-bold uppercase text-slate-400">
                    Actual Logged Receipts
                  </p>
                  <p className="text-lg font-extrabold text-theme-accent mt-0.5">
                    ${fin.actualDirectCost.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {(job.actualExpenses || []).length} supplier/crew receipt(s)
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-theme-bg border border-emerald-500/35">
                  <p className="text-[10px] font-extrabold uppercase text-emerald-400 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    Real Net Profit (After Overhead)
                  </p>
                  <p className="text-xl font-black text-emerald-400 mt-0.5">
                    ${fin.realNetProfit.toLocaleString()} ({fin.realMarginPct}%)
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Updated automatically when closed
                  </p>
                </div>
              </div>

              {/* Log Supplier / Crew Receipt Form */}
              <div className="p-4 rounded-2xl bg-theme-card border border-white/10 space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
                  Log Actual Supplier Invoice, Dumpster or Crew Payout
                </h3>
                <form
                  onSubmit={handleAddActualExpense}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-2"
                >
                  <input
                    required
                    type="text"
                    value={expVendor}
                    onChange={(e) => setExpVendor(e.target.value)}
                    placeholder="Vendor (e.g. ABC Supply Co.)"
                    className="px-3 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
                  />
                  <select
                    value={expCategory}
                    onChange={(e) => setExpCategory(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
                  >
                    {EXPENSE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    type="number"
                    step="0.01"
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    placeholder="Amount ($)"
                    className="px-3 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={expNotes}
                      onChange={(e) => setExpNotes(e.target.value)}
                      placeholder="Note / Invoice #"
                      className="flex-1 px-2.5 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold shrink-0"
                    >
                      Add
                    </button>
                  </div>
                </form>

                <div className="space-y-2 pt-2">
                  {(job.actualExpenses || []).length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No actual receipts logged yet. Add material or sub-crew costs above.
                    </p>
                  ) : (
                    job.actualExpenses.map((exp) => (
                      <div
                        key={exp.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-theme-surface border border-white/10 text-xs"
                      >
                        <div>
                          <span className="font-extrabold text-white">{exp.vendor}</span>
                          <span className="ml-2 px-2 py-0.5 rounded bg-white/5 text-[10px] text-theme-accent font-bold">
                            {exp.category}
                          </span>
                          {exp.notes && (
                            <span className="ml-2 text-slate-400">• {exp.notes}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-slate-200">
                            -${Number(exp.amount).toLocaleString()}
                          </span>
                          <button
                            onClick={() => handleRemoveActualExpense(exp.id)}
                            className="text-slate-500 hover:text-rose-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {subTab === 'po' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-theme-card border border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                    <Package className="w-4 h-4 text-theme-accent" />
                    Phase 2A — Supplier Material Lists &amp; PO Tracking
                  </h3>
                  <p className="text-xs text-slate-400">
                    Convert approved estimates into POs for Home Depot, Menards, Reese, or local suppliers &amp; track quotes, deliveries, receipts, and returns.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const poText = [
                      `MATERIAL PURCHASE ORDER — ${branding.companyName}`,
                      `Job: ${job.title} (#${job.id.toUpperCase()})`,
                      `Delivery Address: ${property?.address}`,
                      `Requested Drop Date: ${job.scheduledDate || 'TBD'}`,
                      `Contact: ${branding.ownerName} • ${branding.phone}`,
                      '',
                      'LINE ITEMS (incl. Waste Factor):',
                      ...(est.items || []).map((i) => {
                        const orderQty = (
                          Number(i.quantity || 0) *
                          (1 + Number(i.wastePct || 0) / 100)
                        ).toFixed(1);
                        return `- ${i.description}: ${orderQty} ${i.unit}(s) [base ${i.quantity} + ${i.wastePct}% waste]`;
                      }),
                    ].join('\n');
                    navigator.clipboard.writeText(poText);
                    setPoCopied(true);
                    setTimeout(() => setPoCopied(false), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold"
                >
                  {poCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{poCopied ? 'PO Copied!' : 'Copy Material PO'}</span>
                </button>
              </div>

              <div className="rounded-2xl bg-theme-card border border-white/10 overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-theme-bg text-slate-400 uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Material / Scope Item</th>
                      <th className="p-3">Base Qty</th>
                      <th className="p-3">Waste %</th>
                      <th className="p-3 text-theme-accent">Order Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {(est.items || []).length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-6 text-center text-slate-500">
                          Add line items in tab 1 (Profit Calculator) to generate a Material PO.
                        </td>
                      </tr>
                    ) : (
                      est.items.map((item) => {
                        const orderQty = (
                          Number(item.quantity || 0) *
                          (1 + Number(item.wastePct || 0) / 100)
                        ).toFixed(1);
                        return (
                          <tr key={item.id}>
                            <td className="p-3 font-bold text-white">{item.description}</td>
                            <td className="p-3 text-slate-300">
                              {item.quantity} {item.unit}
                            </td>
                            <td className="p-3 text-slate-400">{item.wastePct}%</td>
                            <td className="p-3 font-extrabold text-theme-accent">
                              {orderQty} {item.unit}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Phase 2A: Supplier Order Tracking, Quotes, Receipts & Returns */}
              <div className="p-4 rounded-2xl bg-theme-card border border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
                    Tracked Purchase Orders, Deliveries &amp; Returns ({(job.supplierOrders || []).length})
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      const next = [
                        {
                          id: `po-${Date.now()}`,
                          supplier: 'Home Depot',
                          poNumber: `PO-${Math.floor(1000 + Math.random() * 9000)}`,
                          status: 'Quote Attached',
                          deliveryDate: job.scheduledDate || new Date().toISOString().split('T')[0],
                          amount: 0,
                          notes: '',
                        },
                        ...(job.supplierOrders || []),
                      ];
                      onUpdateJob(job.id, { supplierOrders: next });
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-theme-accent text-theme-accentText text-[11px] font-extrabold"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Supplier PO</span>
                  </button>
                </div>

                {(job.supplierOrders || []).length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No supplier POs tracked yet. Click &ldquo;Add Supplier PO&rdquo; to attach quotes, confirmations, delivery dates, receipts, or returns.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {(job.supplierOrders || []).map((ord) => (
                      <div key={ord.id} className="p-3 rounded-xl bg-theme-surface border border-white/10 grid grid-cols-1 sm:grid-cols-6 gap-2 items-center text-xs">
                        <select
                          value={ord.supplier}
                          onChange={(e) => onUpdateJob(job.id, { supplierOrders: job.supplierOrders.map((o) => o.id === ord.id ? { ...o, supplier: e.target.value } : o) })}
                          className="px-2 py-1.5 rounded-lg bg-theme-card border border-white/10 text-white font-bold"
                        >
                          {['Home Depot', 'Menards', 'Reese Wholesale', 'ABC Supply Co.', 'Beacon Building Products', 'SRS Distribution', 'Local Supplier'].map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={ord.poNumber}
                          onChange={(e) => onUpdateJob(job.id, { supplierOrders: job.supplierOrders.map((o) => o.id === ord.id ? { ...o, poNumber: e.target.value } : o) })}
                          placeholder="PO / Conf #"
                          className="px-2 py-1.5 rounded-lg bg-theme-card border border-white/10 text-white font-mono"
                        />
                        <select
                          value={ord.status}
                          onChange={(e) => onUpdateJob(job.id, { supplierOrders: job.supplierOrders.map((o) => o.id === ord.id ? { ...o, status: e.target.value } : o) })}
                          className="px-2 py-1.5 rounded-lg bg-theme-card border border-white/10 text-theme-accent font-bold"
                        >
                          <option value="Quote Attached">Quote Attached</option>
                          <option value="Ordered / Confirmed">Ordered / Confirmed</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Receipt Logged">Receipt Logged</option>
                          <option value="Returned / Credit">Returned / Credit</option>
                        </select>
                        <input
                          type="date"
                          value={ord.deliveryDate}
                          onChange={(e) => onUpdateJob(job.id, { supplierOrders: job.supplierOrders.map((o) => o.id === ord.id ? { ...o, deliveryDate: e.target.value } : o) })}
                          className="px-2 py-1.5 rounded-lg bg-theme-card border border-white/10 text-white"
                        />
                        <input
                          type="number"
                          value={ord.amount}
                          onChange={(e) => onUpdateJob(job.id, { supplierOrders: job.supplierOrders.map((o) => o.id === ord.id ? { ...o, amount: Number(e.target.value) } : o) })}
                          placeholder="Amount ($)"
                          className="px-2 py-1.5 rounded-lg bg-theme-card border border-white/10 text-white"
                        />
                        <button
                          type="button"
                          onClick={() => onUpdateJob(job.id, { supplierOrders: job.supplierOrders.filter((o) => o.id !== ord.id) })}
                          className="p-1.5 text-slate-400 hover:text-rose-400 justify-self-end"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {subTab === 'invoice' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl border border-white/10 bg-theme-card space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                  <FilePlus2 className="w-4 h-4 text-theme-accent" />
                  <span>Approved Change Orders (Extras)</span>
                </h3>

                <form onSubmit={handleAddChangeOrder} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={coDesc}
                    onChange={(e) => setCoDesc(e.target.value)}
                    placeholder="e.g. 4 sheets rotted OSB decking replaced @ $85/ea"
                    className="flex-1 px-3 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
                  />
                  <input
                    type="number"
                    value={coAmount}
                    onChange={(e) => setCoAmount(e.target.value)}
                    placeholder="Amount ($)"
                    className="w-full sm:w-32 px-3 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-extrabold bg-theme-accent text-theme-accentText"
                  >
                    Add Change Order
                  </button>
                </form>

                {(est.changeOrders || []).length > 0 && (
                  <div className="space-y-1.5">
                    {est.changeOrders.map((co) => (
                      <div
                        key={co.id}
                        className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs"
                      >
                        <span className="font-semibold text-slate-200">{co.description}</span>
                        <span className="font-extrabold text-theme-accent">
                          +${Number(co.amount).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-4 rounded-2xl border border-white/10 bg-theme-card space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4 text-emerald-400" />
                    <span>Record Customer Payment (Cash / Check)</span>
                  </h3>
                  <span className="text-xs font-extrabold text-theme-accent">
                    Remaining Balance: ${fin.balanceDue.toLocaleString()}
                  </span>
                </div>

                <form
                  onSubmit={handleRecordPayment}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-2"
                >
                  <input
                    required
                    type="number"
                    step="0.01"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    placeholder="Amount ($)"
                    className="px-3 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
                  />
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
                  >
                    <option value="Check">Check</option>
                    <option value="Cash">Cash</option>
                    <option value="ACH / Other">ACH / Other</option>
                  </select>
                  <input
                    type="text"
                    value={payCheckNum}
                    onChange={(e) => setPayCheckNum(e.target.value)}
                    placeholder={payMethod === 'Check' ? 'Check #' : 'Reference (optional)'}
                    className="px-3 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
                  />
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={payDate}
                      onChange={(e) => setPayDate(e.target.value)}
                      className="flex-1 px-2 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-xl text-xs font-extrabold text-slate-950 bg-emerald-400 hover:bg-emerald-300 shrink-0"
                    >
                      Save
                    </button>
                  </div>
                </form>

                <div className="space-y-2 pt-2">
                  {(job.payments || []).length === 0 ? (
                    <p className="text-xs text-slate-500">No payments logged yet.</p>
                  ) : (
                    job.payments.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs"
                      >
                        <div>
                          <span className="font-extrabold text-emerald-300">
                            ${Number(p.amount).toLocaleString()}
                          </span>{' '}
                          <span className="text-slate-300">
                            via {p.method}
                            {p.checkNumber ? ` (#${p.checkNumber})` : ''} on {p.date}
                          </span>
                        </div>
                        <button
                          onClick={() =>
                            alert(
                              `RECEIPT — ${branding.companyName}\nCustomer: ${customer?.name}\nJob: ${job.title}\nPaid: $${Number(p.amount).toLocaleString()} (${p.method}${p.checkNumber ? ` #${p.checkNumber}` : ''})\nRemaining Balance: $${fin.balanceDue.toLocaleString()}`
                            )
                          }
                          className="inline-flex items-center gap-1 text-theme-accent font-extrabold hover:underline"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          Send Receipt
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
