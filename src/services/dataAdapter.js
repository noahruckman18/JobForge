import {
  INITIAL_BRANDING,
  INITIAL_CUSTOMERS,
  INITIAL_JOBS,
  INITIAL_PROPERTIES,
  INITIAL_SERVICE_TEMPLATES,
  INITIAL_EMAILS,
} from '../data/seedData';

const STORAGE_KEY = 'jobforge_suite_v5_0';
const NEATBOOKS_OUTBOX_KEY = 'jobforge_neatbooks_sync_outbox_v5';
const TUTORIAL_SEEN_KEY = 'jobforge_tutorial_completed_v5';

export function loadDatabase() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...parsed,
        branding: { ...INITIAL_BRANDING, ...(parsed.branding || {}) },
        emails: parsed.emails || INITIAL_EMAILS,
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
  localStorage.removeItem(NEATBOOKS_OUTBOX_KEY);
  return loadDatabase();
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

  // Estimated costs
  const totalMaterials = items.reduce((sum, item) => sum + Number(item.materialCost || 0), 0);
  const totalSubLabor = items.reduce((sum, item) => sum + Number(item.subLaborCost || 0), 0);
  const estimatedDirectCost = totalMaterials + totalSubLabor;
  const overheadAmount = Math.round(contractTotal * (Number(est.overheadPct || 0) / 100));
  const netProfit = contractTotal - estimatedDirectCost - overheadAmount;
  const marginPct = contractTotal > 0 ? ((netProfit / contractTotal) * 100).toFixed(1) : '0.0';

  // Actual logged expenses (receipts & payouts)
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

export function getNeatbooksOutbox() {
  try {
    return JSON.parse(localStorage.getItem(NEATBOOKS_OUTBOX_KEY) || '[]');
  } catch {
    return [];
  }
}

export function clearNeatbooksOutboxItem(crmJobId) {
  const existing = getNeatbooksOutbox();
  const filtered = existing.filter((i) => i.crmJobId !== crmJobId);
  localStorage.setItem(NEATBOOKS_OUTBOX_KEY, JSON.stringify(filtered));
  return filtered;
}

export function queueJobForNeatbooksSync(job, customer, property, branding) {
  const fin = calculateJobFinancials(job);
  const payload = {
    crmJobId: job.id,
    queuedAt: new Date().toISOString(),
    company: {
      name: branding.companyName,
      contactName: branding.ownerName,
      email: branding.email,
      phone: branding.phone,
      businessType: 'contractor',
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
      customerName: customer?.name || '',
      contractAmount: fin.contractTotal,
      completedDate: new Date().toISOString().split('T')[0],
      status: 'Completed',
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
    estimatedSuppliesCost: fin.totalMaterials,
    estimatedSubLaborCost: fin.totalSubLabor,
  };

  try {
    const existing = getNeatbooksOutbox();
    const filtered = existing.filter((item) => item.crmJobId !== job.id);
    filtered.push(payload);
    localStorage.setItem(NEATBOOKS_OUTBOX_KEY, JSON.stringify(filtered));
  } catch (err) {
    console.error('Neatbooks sync queue error:', err);
  }
  return payload;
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
