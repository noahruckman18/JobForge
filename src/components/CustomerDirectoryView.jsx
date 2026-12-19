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
import { Users, Search, Phone, Mail, MapPin, Briefcase, DollarSign } from 'lucide-react';
import { calculateJobFinancials } from '../services/dataAdapter';

export default function CustomerDirectoryView({
  customers,
  properties,
  jobs,
  onSelectJob,
  setBoardView,
  setIsInspectorOpen,
}) {
  const [search, setSearch] = useState('');

  const filtered = customers.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.name?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex-1 min-w-0 overflow-y-auto bg-theme-bg p-4 sm:p-6 pb-20 md:pb-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-theme-accent" />
            <span>Customer Directory ({customers.length})</span>
          </h2>
          <p className="text-xs text-slate-400">
            All homeowners, builders, properties, and lifetime job revenue in one searchable list.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, phone, email..."
            className="w-full pl-8 pr-3 py-2 rounded-xl bg-theme-surface border border-white/10 text-xs text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((cust) => {
          const custProps = properties.filter((p) => p.customerId === cust.id);
          const custJobs = jobs.filter((j) => j.customerId === cust.id);
          const lifetimeValue = custJobs.reduce(
            (sum, j) => sum + calculateJobFinancials(j).contractTotal,
            0
          );

          return (
            <div
              key={cust.id}
              className="rounded-2xl bg-theme-surface border border-white/10 p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-white">{cust.name}</h3>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-theme-card text-theme-accent border border-white/10">
                    {cust.customerType || 'Homeowner'} • {cust.leadSource || 'Direct'}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Lifetime Value</p>
                  <p className="text-sm font-black text-emerald-400 flex items-center justify-end gap-0.5">
                    <DollarSign className="w-3.5 h-3.5" />
                    {lifetimeValue.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 text-xs text-slate-300">
                {cust.phone && (
                  <a href={`tel:${cust.phone}`} className="inline-flex items-center gap-1 hover:text-emerald-400">
                    <Phone className="w-3.5 h-3.5 text-theme-accent" />
                    {cust.phone}
                  </a>
                )}
                {cust.email && (
                  <span className="inline-flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-theme-accent" />
                    {cust.email}
                  </span>
                )}
              </div>

              {custProps.length > 0 && (
                <div className="text-[11px] text-slate-400 space-y-1">
                  {custProps.map((p) => (
                    <div key={p.id} className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-theme-accent shrink-0" />
                      <span>{p.address}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-white/10 flex flex-wrap gap-1.5">
                {custJobs.map((j) => (
                  <button
                    key={j.id}
                    onClick={() => {
                      onSelectJob(j.id);
                      setBoardView('pipeline');
                      setIsInspectorOpen(true);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-theme-card hover:brightness-125 border border-white/10 text-[11px] font-bold text-slate-200"
                  >
                    <Briefcase className="w-3 h-3 text-theme-accent" />
                    <span>
                      {j.title} ({j.stage})
                    </span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
