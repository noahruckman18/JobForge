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
  accentColor,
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
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5" style={{ color: accentColor }} />
            <h2 className="font-bold text-base text-slate-900">Quick Lead Capture (&lt;60s)</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-slate-100">
            <button
              type="button"
              onClick={() => setMode('new_customer')}
              className={`py-1.5 rounded-md text-xs font-semibold transition ${
                mode === 'new_customer'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              New Customer
            </button>
            <button
              type="button"
              onClick={() => setMode('existing_customer')}
              className={`py-1.5 rounded-md text-xs font-semibold transition ${
                mode === 'existing_customer'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Existing Customer / Property
            </button>
          </div>

          {mode === 'new_customer' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Customer Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Jordan Miller"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(555) 123-4567"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Property Street Address *
                </label>
                <input
                  required
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="1240 Oak St, Lafayette, IN"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Lead Source
                  </label>
                  <select
                    value={leadSource}
                    onChange={(e) => setLeadSource(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {LEAD_SOURCES.map((src) => (
                      <option key={src} value={src}>
                        {src}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Client Type
                  </label>
                  <select
                    value={customerType}
                    onChange={(e) => setCustomerType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Customer *
                </label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => {
                    setSelectedCustomerId(e.target.value);
                    setSelectedPropertyId('');
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Property Address *
                </label>
                <select
                  value={selectedPropertyId || customerProps[0]?.id || 'new_prop'}
                  onChange={(e) => setSelectedPropertyId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    New Property Address *
                  </label>
                  <input
                    required
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="502 Walnut Ave, Lafayette, IN"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Job Title / Service Needed *
              </label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Full Roof Replacement"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contract / Warranty Template
              </label>
              <select
                value={serviceTemplateId}
                onChange={(e) => setServiceTemplateId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Next Action
              </label>
              <input
                type="text"
                value={nextAction}
                onChange={(e) => setNextAction(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={nextActionDue}
                onChange={(e) => setNextActionDue(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 p-3 border border-slate-200 space-y-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={isInsurance}
                onChange={(e) => setIsInsurance(e.target.checked)}
                className="rounded border-slate-300"
              />
              <ShieldAlert className="w-4 h-4 text-purple-600" />
              <span>Insurance Claim Involved</span>
            </label>
            {isInsurance && (
              <input
                type="text"
                value={insuranceClaimNum}
                onChange={(e) => setInsuranceClaimNum(e.target.value)}
                placeholder="Claim # (optional — can add adjuster info inside job file)"
                className="w-full px-3 py-1.5 rounded-md border border-slate-300 text-xs bg-white"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Quick Call / Site Note (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Steep front slope, dog in backyard, call after 4pm..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-xs font-bold text-white shadow-sm hover:opacity-95"
              style={{ backgroundColor: accentColor }}
            >
              Save Lead to Pipeline
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
