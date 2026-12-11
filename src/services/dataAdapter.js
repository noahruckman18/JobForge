import {
  INITIAL_BRANDING,
  INITIAL_CUSTOMERS,
  INITIAL_JOBS,
  INITIAL_PROPERTIES,
  INITIAL_SERVICE_TEMPLATES,
} from '../data/seedData';

const STORAGE_KEY = 'jobforge_dynamic_brand_v4_1';
const NEATBOOKS_OUTBOX_KEY = 'jobforge_neatbooks_sync_outbox_v1';

export function loadDatabase() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...parsed,
        branding: { ...INITIAL_BRANDING, ...(parsed.branding || {}) },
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
  const overheadAmount = Math.round(contractTotal * (Number(est.overheadPct || 0) / 100));
  const netProfit = contractTotal - totalMaterials - totalSubLabor - overheadAmount;
  const marginPct = contractTotal > 0 ? ((netProfit / contractTotal) * 100).toFixed(1) : '0.0';

  const totalPaid = (job.payments || []).reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const balanceDue = Math.max(0, contractTotal - totalPaid);

  return {
    baseSelling,
    upgradeAddon,
    approvedChangeOrders,
    contractTotal,
    totalMaterials,
    totalSubLabor,
    overheadAmount,
    netProfit,
    marginPct,
    totalPaid,
    balanceDue,
  };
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
    estimatedSuppliesCost: fin.totalMaterials,
    estimatedSubLaborCost: fin.totalSubLabor,
  };

  try {
    const existing = JSON.parse(localStorage.getItem(NEATBOOKS_OUTBOX_KEY) || '[]');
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
  a.download = `velox-exteriors-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
