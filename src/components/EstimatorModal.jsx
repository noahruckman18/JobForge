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
} from 'lucide-react';
import { calculateJobFinancials } from '../services/dataAdapter';

export default function EstimatorModal({
  job,
  customer,
  property,
  serviceTemplates,
  branding,
  onClose,
  onUpdateJob,
}) {
  const [subTab, setSubTab] = useState('calculator');
  const [signerName, setSignerName] = useState(customer?.name || '');

  // Change Order State
  const [coDesc, setCoDesc] = useState('');
  const [coAmount, setCoAmount] = useState('');

  // Payment State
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
    updateEstimate({
      signed: true,
      signedBy: signerName.trim(),
      signedAt: new Date().toISOString().split('T')[0],
    });
    if (job.stage === 'Estimate Sent' || job.stage === 'Estimate Needed') {
      onUpdateJob(job.id, {
        stage: 'Approved',
        estimate: {
          ...est,
          signed: true,
          signedBy: signerName.trim(),
          signedAt: new Date().toISOString().split('T')[0],
        },
      });
    }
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
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full h-full sm:h-auto sm:max-h-[94vh] sm:max-w-5xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div
          className="px-4 sm:px-6 py-4 text-white flex items-center justify-between shrink-0"
          style={{ backgroundColor: branding.primaryColor || '#0f172a' }}
        >
          <div>
            <h2 className="font-bold text-base sm:text-lg">
              {job.title} — Estimate, Proposal & Invoice
            </h2>
            <p className="text-xs text-slate-300">
              {customer?.name} • {property?.address}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-4 shrink-0 overflow-x-auto">
          {[
            { id: 'calculator', label: '1. Profit Calculator' },
            { id: 'proposal', label: '2. Branded Proposal & E-Sign' },
            { id: 'invoice', label: '3. Change Orders, Invoice & Payments' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`px-4 py-3 text-xs font-bold border-b-2 whitespace-nowrap transition ${
                subTab === t.id
                  ? 'border-orange-600 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {subTab === 'calculator' && (
            <>
              {/* Service Template & Deposit Split Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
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
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                  >
                    {serviceTemplates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Deposit Split (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={est.depositPct ?? 40}
                    onChange={(e) => updateEstimate({ depositPct: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Overhead Allocation (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={est.overheadPct ?? 10}
                    onChange={(e) => updateEstimate({ overheadPct: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                </div>
              </div>

              {/* Line Items Table */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Internal Job Costing & Unit Pricing (Only You See Costs)
                  </h3>
                  <button
                    onClick={handleAddLineItem}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white"
                    style={{ backgroundColor: branding.accentColor || '#ea580c' }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Line Item
                  </button>
                </div>

                {(est.items || []).map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl border border-slate-200 bg-white space-y-2.5 shadow-2xs"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) =>
                          handleUpdateLineItem(item.id, 'description', e.target.value)
                        }
                        className="flex-1 px-2.5 py-1.5 rounded-md border border-slate-300 text-xs font-semibold"
                        placeholder="Scope item description..."
                      />
                      <button
                        onClick={() => handleRemoveLineItem(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
                      <div>
                        <label className="block text-[10px] text-slate-500">Unit Type</label>
                        <select
                          value={item.unit}
                          onChange={(e) =>
                            handleUpdateLineItem(item.id, 'unit', e.target.value)
                          }
                          className="w-full px-2 py-1.5 rounded border border-slate-300 bg-white"
                        >
                          <option value="square">Per Square</option>
                          <option value="linear_foot">Linear Ft</option>
                          <option value="flat">Flat Rate</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-500">Qty</label>
                        <input
                          type="number"
                          step="0.5"
                          value={item.quantity}
                          onChange={(e) =>
                            handleUpdateLineItem(item.id, 'quantity', Number(e.target.value))
                          }
                          className="w-full px-2 py-1.5 rounded border border-slate-300"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-500">Waste %</label>
                        <input
                          type="number"
                          value={item.wastePct}
                          onChange={(e) =>
                            handleUpdateLineItem(item.id, 'wastePct', Number(e.target.value))
                          }
                          className="w-full px-2 py-1.5 rounded border border-slate-300"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-500">Material ($)</label>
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
                          className="w-full px-2 py-1.5 rounded border border-slate-300"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-500">Sub Labor ($)</label>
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
                          className="w-full px-2 py-1.5 rounded border border-slate-300"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-700">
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
                          className="w-full px-2 py-1.5 rounded border border-slate-900 font-bold"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Optional Good / Better Upgrade Toggle */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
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
                      className="sm:col-span-2 px-3 py-1.5 rounded border border-slate-300 text-xs bg-white"
                    />
                    <input
                      type="number"
                      value={est.upgradePriceDelta || 0}
                      onChange={(e) =>
                        updateEstimate({ upgradePriceDelta: Number(e.target.value) })
                      }
                      placeholder="Upgrade +$ Price"
                      className="px-3 py-1.5 rounded border border-slate-300 text-xs bg-white"
                    />
                  </div>
                )}
              </div>

              {/* Live Internal Net Profit Bar */}
              <div className="rounded-xl bg-slate-900 text-white p-4 grid grid-cols-2 sm:grid-cols-5 gap-3 items-center">
                <div>
                  <p className="text-[11px] text-slate-400">Customer Price</p>
                  <p className="text-base font-bold">${fin.contractTotal.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Materials + Labor</p>
                  <p className="text-sm font-semibold text-slate-200">
                    -${(fin.totalMaterials + fin.totalSubLabor).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Overhead ({est.overheadPct}%)</p>
                  <p className="text-sm font-semibold text-slate-200">
                    -${fin.overheadAmount.toLocaleString()}
                  </p>
                </div>
                <div className="col-span-2 sm:text-right">
                  <p className="text-[11px] text-emerald-400 font-semibold uppercase">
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
            <div className="max-w-2xl mx-auto border border-slate-300 rounded-2xl p-5 sm:p-7 bg-white shadow-sm space-y-5">
              {/* Branded Proposal Header */}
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
                      style={{ backgroundColor: branding.accentColor || '#ea580c' }}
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
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Proposal
                  </span>
                  <p className="text-sm font-bold text-slate-900">#{job.id.toUpperCase()}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="font-bold text-slate-400 uppercase">Prepared For</p>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">{customer?.name}</p>
                  <p className="text-slate-600">{property?.address}</p>
                  <p className="text-slate-600">{customer?.phone}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-400 uppercase">Project</p>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">{job.title}</p>
                  <p className="text-slate-600">{template?.name}</p>
                </div>
              </div>

              {/* Scope & Pricing */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase text-slate-700">Scope of Work</h4>
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg">
                  {template?.scope}
                </p>
              </div>

              <div className="border-t border-b border-slate-200 py-3 space-y-2">
                {(est.items || []).map((item) => (
                  <div key={item.id} className="flex justify-between text-xs">
                    <span className="font-medium text-slate-800">{item.description}</span>
                    <span className="font-bold text-slate-900">
                      ${Number(item.sellingPrice).toLocaleString()}
                    </span>
                  </div>
                ))}

                {est.hasUpgradeOption && (
                  <div className="pt-2 space-y-1.5">
                    <p className="text-[11px] font-bold text-slate-500 uppercase">
                      Select Package Option:
                    </p>
                    <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 text-xs cursor-pointer">
                      <span className="flex items-center gap-2 font-semibold">
                        <input
                          type="radio"
                          checked={est.selectedOption !== 'upgrade'}
                          onChange={() => updateEstimate({ selectedOption: 'standard' })}
                        />
                        Standard Package
                      </span>
                      <span className="font-bold">${fin.baseSelling.toLocaleString()}</span>
                    </label>
                    <label className="flex items-center justify-between p-2.5 rounded-lg border border-orange-200 bg-orange-50/40 text-xs cursor-pointer">
                      <span className="flex items-center gap-2 font-semibold">
                        <input
                          type="radio"
                          checked={est.selectedOption === 'upgrade'}
                          onChange={() => updateEstimate({ selectedOption: 'upgrade' })}
                        />
                        {est.upgradeLabel || 'Premium Upgrade'}
                      </span>
                      <span className="font-bold">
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

              {/* Exclusions, Extra Work & Warranty */}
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

              {/* On-Site / Digital Signature Block */}
              {est.signed ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-900">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <div>
                      <p className="text-xs font-bold">
                        Digitally Signed by {est.signedBy}
                      </p>
                      <p className="text-[11px] text-emerald-700">Date: {est.signedAt}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSignProposal}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-300 space-y-3"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <PenTool className="w-4 h-4 text-orange-600" />
                    <span>Customer Digital Acceptance (Sign On-Site or via Link)</span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      required
                      type="text"
                      value={signerName}
                      onChange={(e) => setSignerName(e.target.value)}
                      placeholder="Type full legal name to sign..."
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm italic font-serif bg-white"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg text-xs font-bold text-white"
                      style={{ backgroundColor: branding.accentColor || '#ea580c' }}
                    >
                      Accept & Sign Proposal
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {subTab === 'invoice' && (
            <div className="space-y-6">
              {/* Change Orders */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <FilePlus2 className="w-4 h-4 text-orange-600" />
                  <span>Approved Change Orders (Extras)</span>
                </h3>

                <form onSubmit={handleAddChangeOrder} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={coDesc}
                    onChange={(e) => setCoDesc(e.target.value)}
                    placeholder="e.g. 4 sheets rotted OSB decking replaced @ $85/ea"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="number"
                    value={coAmount}
                    onChange={(e) => setCoAmount(e.target.value)}
                    placeholder="Amount ($)"
                    className="w-full sm:w-32 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-slate-900"
                  >
                    Add Change Order
                  </button>
                </form>

                {(est.changeOrders || []).length > 0 && (
                  <div className="space-y-1.5">
                    {est.changeOrders.map((co) => (
                      <div
                        key={co.id}
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs"
                      >
                        <span className="font-medium text-slate-800">{co.description}</span>
                        <span className="font-bold text-slate-900">
                          +${Number(co.amount).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Record Cash / Check Payments */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                    <span>Record Customer Payment (Cash / Check)</span>
                  </h3>
                  <span className="text-xs font-bold text-amber-800">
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
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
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
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={payDate}
                      onChange={(e) => setPayDate(e.target.value)}
                      className="flex-1 px-2 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                    <button
                      type="submit"
                      className="px-3 py-2 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shrink-0"
                    >
                      Save
                    </button>
                  </div>
                </form>

                {/* Payment Ledger & Instant Receipt Trigger */}
                <div className="space-y-2 pt-2">
                  {(job.payments || []).length === 0 ? (
                    <p className="text-xs text-slate-400">No payments logged yet.</p>
                  ) : (
                    job.payments.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-200 text-xs"
                      >
                        <div>
                          <span className="font-bold text-emerald-950">
                            ${Number(p.amount).toLocaleString()}
                          </span>{' '}
                          <span className="text-emerald-800">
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
                          className="inline-flex items-center gap-1 text-emerald-800 font-bold hover:underline"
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
