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
import {
  INITIAL_BRANDING,
  INITIAL_CUSTOMERS,
  INITIAL_JOBS,
  INITIAL_PROPERTIES,
  INITIAL_SERVICE_TEMPLATES,
  INITIAL_EMAILS,
  INITIAL_PRICEBOOK,
  INITIAL_SUBCONTRACTORS,
} from '../data/seedData';

const STORAGE_KEY = 'jobforge_suite_v5_3';
const NEATBOOKS_AUDIT_KEY = 'jobforge_neatbooks_events_v5_3';
const TENANTS_KEY = 'jobforge_tenants_registry_v5_3';
const TUTORIAL_SEEN_KEY = 'jobforge_tutorial_completed_v5';

export const TRADE_TEMPLATE_PACKS = [
  { id: 'roofing_exteriors', label: 'Roofing & Exteriors' },
  { id: 'gutters_siding', label: 'Seamless Gutters & Siding' },
  { id: 'general_remodeling', label: 'General Remodeling & GC' },
  { id: 'holiday_lighting', label: 'Holiday & Exterior Lighting' },
];

const INITIAL_TENANTS = [
  {
    id: 'tenant-velox',
    companyName: 'Velox Exteriors',
    ownerName: 'Leonel',
    email: 'leonel@veloxexteriors.com',
    phone: '(555) 890-4412',
    tradeTemplate: 'roofing_exteriors',
    themePreset: 'amber-crimson-obsidian',
    status: 'active',
    neatbooksAutoSync: true,
    neatbooksWebhookUrl: '',
    gmailInboxEnabled: true,
    gmailFilterLabel: 'JobForge',
    scheduleEnabled: true,
    jobCostingEnabled: true,
    createdAt: '2026-12-01',
  },
];

export function loadDatabase() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...parsed,
        branding: { ...INITIAL_BRANDING, ...(parsed.branding || {}) },
        emails: parsed.emails || INITIAL_EMAILS,
        pricebook: parsed.pricebook || INITIAL_PRICEBOOK,
        subcontractors: parsed.subcontractors || INITIAL_SUBCONTRACTORS,
      };
    }
  } catch (err) {
    console.error('Failed to read local store:', err);
  }
  const initial = {
    branding: INITIAL_BRANDING,
    serviceTemplates: INITIAL_SERVICE_TEMPLATES,
    customers: INITIAL_CUSTOMERS,
    properties: INITIAL_PROPERTIES,
    jobs: INITIAL_JOBS,
    emails: INITIAL_EMAILS,
    pricebook: INITIAL_PRICEBOOK,
    subcontractors: INITIAL_SUBCONTRACTORS,
  };
  saveDatabase(initial);
  return initial;
}

export function saveDatabase(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    console.error('Failed to persist local store:', err);
  }
}

export function resetDemoDatabase() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(NEATBOOKS_AUDIT_KEY);
  return loadDatabase();
}

export function loadTenants() {
  try {
    const raw = localStorage.getItem(TENANTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  localStorage.setItem(TENANTS_KEY, JSON.stringify(INITIAL_TENANTS));
  return INITIAL_TENANTS;
}

export function saveTenants(tenants) {
  try {
    localStorage.setItem(TENANTS_KEY, JSON.stringify(tenants));
  } catch (err) {
    console.error('Failed to persist tenants:', err);
  }
}

export function hasCompletedTutorial() {
  return localStorage.getItem(TUTORIAL_SEEN_KEY) === 'true';
}

export function markTutorialCompleted(completed = true) {
  if (completed) {
    localStorage.setItem(TUTORIAL_SEEN_KEY, 'true');
  } else {
    localStorage.removeItem(TUTORIAL_SEEN_KEY);
  }
}

export function calculateJobFinancials(job) {
  const est = job.estimate || {};
  const items = est.items || [];
  const baseSelling = items.reduce((sum, item) => sum + Number(item.sellingPrice || 0), 0);
  const upgradeAddon =
    est.hasUpgradeOption && est.selectedOption === 'upgrade'
      ? Number(est.upgradePriceDelta || 0)
      : 0;
  const approvedChangeOrders = (est.changeOrders || [])
    .filter((co) => co.approved)
    .reduce((sum, co) => sum + Number(co.amount || 0), 0);

  const contractTotal = baseSelling + upgradeAddon + approvedChangeOrders;

  const totalMaterials = items.reduce((sum, item) => sum + Number(item.materialCost || 0), 0);
  const totalSubLabor = items.reduce((sum, item) => sum + Number(item.subLaborCost || 0), 0);
  const estimatedDirectCost = totalMaterials + totalSubLabor;
  const overheadAmount = Math.round(contractTotal * (Number(est.overheadPct || 0) / 100));
  const netProfit = contractTotal - estimatedDirectCost - overheadAmount;
  const marginPct = contractTotal > 0 ? ((netProfit / contractTotal) * 100).toFixed(1) : '0.0';

  const actualExpensesList = job.actualExpenses || [];
  const actualDirectCost = actualExpensesList.reduce(
    (sum, exp) => sum + Number(exp.amount || 0),
    0
  );
  const hasActualExpenses = actualExpensesList.length > 0;
  const realNetProfit = contractTotal - actualDirectCost - overheadAmount;
  const realMarginPct =
    contractTotal > 0 ? ((realNetProfit / contractTotal) * 100).toFixed(1) : '0.0';

  const totalPaid = (job.payments || []).reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const balanceDue = Math.max(0, contractTotal - totalPaid);

  return {
    baseSelling,
    upgradeAddon,
    approvedChangeOrders,
    contractTotal,
    totalMaterials,
    totalSubLabor,
    estimatedDirectCost,
    overheadAmount,
    netProfit,
    marginPct,
    actualDirectCost,
    hasActualExpenses,
    realNetProfit,
    realMarginPct,
    totalPaid,
    balanceDue,
  };
}

export function getNeatbooksSyncEvents() {
  try {
    return JSON.parse(localStorage.getItem(NEATBOOKS_AUDIT_KEY) || '[]');
  } catch {
    return [];
  }
}

function appendNeatbooksSyncEvent(eventObj) {
  try {
    const existing = getNeatbooksSyncEvents();
    const updated = [eventObj, ...existing].slice(0, 100);
    localStorage.setItem(NEATBOOKS_AUDIT_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

// DIRECT AUTO-SYNC: Fires immediately when a job moves to `Paid & Closed` (no manual queue)
export async function pushNeatbooksJobClosed(job, customer, property, branding, webhookUrl = '') {
  const fin = calculateJobFinancials(job);
  const eventPayload = {
    eventId: `evt-${Date.now()}`,
    event: 'job.closed',
    crmJobId: job.id,
    occurredAt: new Date().toISOString(),
    company: {
      name: branding.companyName,
      contactName: branding.ownerName,
      email: branding.email,
      phone: branding.phone,
    },
    customer: {
      name: customer?.name || 'Unknown Customer',
      email: customer?.email || '',
      phone: customer?.phone || '',
      address: property?.address || '',
    },
    jobSite: {
      crmJobId: job.id,
      siteName: job.title,
      address: property?.address || '',
      contractAmount: fin.contractTotal,
      completedDate: new Date().toISOString().split('T')[0],
      status: 'Paid & Closed',
    },
    incomePayments: (job.payments || []).map((p) => ({
      crmJobId: job.id,
      amount: Number(p.amount),
      date: p.date,
      method: p.method,
      checkNumber: p.checkNumber || '',
      description: `${job.title} — Payment (${p.method}${p.checkNumber ? ` #${p.checkNumber}` : ''})`,
    })),
    expenses: (job.actualExpenses || []).map((exp) => ({
      crmJobId: job.id,
      vendor: exp.vendor,
      category: exp.category,
      amount: Number(exp.amount),
      date: exp.date,
      notes: exp.notes || '',
    })),
  };

  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventPayload),
      });
    } catch (err) {
      console.warn('Neatbooks webhook offline/unreachable, logged for background retry:', err);
    }
  }

  appendNeatbooksSyncEvent(eventPayload);
  return eventPayload;
}

// SILENT AUTOMATIC REVERSING ENTRY: Fires immediately in the background when moved back from `Paid & Closed`
export async function pushNeatbooksReversal(
  job,
  customer,
  property,
  branding,
  previousStage,
  newStage,
  webhookUrl = ''
) {
  const today = new Date().toISOString().split('T')[0];
  const reversalPayload = {
    eventId: `rev-${Date.now()}`,
    event: 'job.reversed',
    crmJobId: job.id,
    occurredAt: new Date().toISOString(),
    reversalDate: today,
    reason: `Automatic stage pullback from "${previousStage}" to "${newStage}"`,
    previousStage,
    newStage,
    company: {
      name: branding.companyName,
      contactName: branding.ownerName,
    },
    customer: {
      name: customer?.name || 'Unknown Customer',
    },
    jobSite: {
      crmJobId: job.id,
      siteName: job.title,
      address: property?.address || '',
    },
    // Offsetting negative mirror entries so Neatbooks preserves the audit trail & zeroes out P&L immediately
    offsettingIncomeEntries: (job.payments || []).map((p) => ({
      crmJobId: job.id,
      amount: -Math.abs(Number(p.amount)),
      date: today,
      originalDate: p.date,
      method: p.method,
      description: `REVERSAL — ${job.title} (${p.method}${p.checkNumber ? ` #${p.checkNumber}` : ''})`,
    })),
    offsettingExpenseEntries: (job.actualExpenses || []).map((exp) => ({
      crmJobId: job.id,
      vendor: exp.vendor,
      category: exp.category,
      amount: -Math.abs(Number(exp.amount)),
      date: today,
      originalDate: exp.date,
      notes: `REVERSAL — ${exp.notes || exp.vendor}`,
    })),
  };

  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reversalPayload),
      });
    } catch (err) {
      console.warn('Neatbooks reversal webhook offline/unreachable, logged for background retry:', err);
    }
  }

  appendNeatbooksSyncEvent(reversalPayload);
  return reversalPayload;
}

export function exportDatabaseJson(db) {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `jobforge-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}


export function exportJobsToCsv(jobs, customers, properties) {
  const headers = [
    'Job ID',
    'Customer',
    'Phone',
    'Address',
    'Job Title',
    'Stage',
    'Crew',
    'Next Action',
    'Due Date',
    'Contract Value',
    'Paid',
    'Balance Due',
    'Est Profit',
    'Real Profit',
  ];
  const rows = jobs.map((j) => {
    const c = customers.find((x) => x.id === j.customerId);
    const p = properties.find((x) => x.id === j.propertyId);
    const fin = calculateJobFinancials(j);
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    return [
      esc(j.id),
      esc(c?.name),
      esc(c?.phone),
      esc(p?.address),
      esc(j.title),
      esc(j.stage),
      esc(j.assignedCrew),
      esc(j.nextAction),
      esc(j.nextActionDue),
      fin.contractTotal,
      fin.totalPaid,
      fin.balanceDue,
      fin.netProfit,
      fin.hasActualExpenses ? fin.realNetProfit : fin.netProfit,
    ].join(',');
  });
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `jobforge-jobs-${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}


export function parseJobsCsv(csvText, defaultTemplateId = 'tpl-full-roof') {
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const parseRow = (line) => {
    const out = [];
    let cur = '';
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQ = !inQ;
      } else if (ch === ',' && !inQ) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };
  const headers = parseRow(lines[0]).map((h) => h.toLowerCase());
  const getCol = (row, keys) => {
    const idx = headers.findIndex((h) => keys.some((k) => h.includes(k)));
    return idx >= 0 ? row[idx] || '' : '';
  };
  const today = new Date().toISOString().split('T')[0];
  return lines.slice(1).map((line, i) => {
    const row = parseRow(line);
    const name = getCol(row, ['customer', 'name']) || `Imported Customer ${i + 1}`;
    const phone = getCol(row, ['phone', 'tel']);
    const address = getCol(row, ['address', 'street', 'property']) || 'Address TBD';
    const title = getCol(row, ['title', 'job', 'service', 'project']) || 'Imported Exterior Job';
    const stage = getCol(row, ['stage', 'status']) || 'New Lead';
    const value = Number(String(getCol(row, ['value', 'amount', 'price', 'total'])).replace(/[^0-9.]/g, '')) || 0;
    const due = getCol(row, ['due', 'date']) || today;
    return {
      name,
      phone,
      address,
      title,
      stage,
      value,
      due,
      defaultTemplateId,
    };
  });
}
