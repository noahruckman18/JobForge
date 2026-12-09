import React, { useEffect, useMemo, useState } from 'react';
import HeaderBar from './components/HeaderBar';
import TodayBanner from './components/TodayBanner';
import KanbanBoard from './components/KanbanBoard';
import QuickLeadModal from './components/QuickLeadModal';
import JobDetailModal from './components/JobDetailModal';
import EstimatorModal from './components/EstimatorModal';
import SuperAdminModal from './components/SuperAdminModal';
import {
  loadDatabase,
  saveDatabase,
  resetDemoDatabase,
  exportDatabaseJson,
  queueJobForNeatbooksSync,
} from './services/dataAdapter';

export default function App() {
  const [db, setDb] = useState(() => loadDatabase());
  const [searchQuery, setSearchQuery] = useState('');
  const [todayFilter, setTodayFilter] = useState('all');
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  const [isQuickLeadOpen, setIsQuickLeadOpen] = useState(false);
  const [isSuperAdminOpen, setIsSuperAdminOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [estimatorJobId, setEstimatorJobId] = useState(null);

  useEffect(() => {
    saveDatabase(db);
  }, [db]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return db.jobs.filter((job) => {
      const customer = db.customers.find((c) => c.id === job.customerId);
      const property = db.properties.find((p) => p.id === job.propertyId);

      if (q) {
        const haystack = [
          customer?.name,
          customer?.phone,
          property?.address,
          job.title,
          job.insuranceClaimNum,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (todayFilter === 'new_leads') {
        return !job.holdStatus && job.stage === 'New Lead';
      }
      if (todayFilter === 'visits_today') {
        return (
          !job.holdStatus &&
          job.stage === 'Visit Scheduled' &&
          job.nextActionDue === todayStr
        );
      }
      if (todayFilter === 'due_today') {
        return (
          !job.holdStatus &&
          job.stage !== 'Paid & Closed' &&
          job.nextActionDue === todayStr
        );
      }
      if (todayFilter === 'overdue') {
        return (
          !job.holdStatus &&
          job.stage !== 'Paid & Closed' &&
          job.nextActionDue &&
          job.nextActionDue < todayStr
        );
      }

      return true;
    });
  }, [db.jobs, db.customers, db.properties, searchQuery, todayFilter, todayStr]);

  const handleUpdateJob = (jobId, patch) => {
    setDb((prev) => {
      const updatedJobs = prev.jobs.map((j) => {
        if (j.id !== jobId) return j;
        const merged = { ...j, ...patch };
        if (patch.stage === 'Paid & Closed' && j.stage !== 'Paid & Closed') {
          const customer = prev.customers.find((c) => c.id === merged.customerId);
          const property = prev.properties.find((p) => p.id === merged.propertyId);
          queueJobForNeatbooksSync(merged, customer, property, prev.branding);
          merged.neatbooksSyncStatus = 'queued';
        }
        return merged;
      });
      return { ...prev, jobs: updatedJobs };
    });
  };

  const handleMoveStage = (jobId, targetStage, holdStatus = '') => {
    handleUpdateJob(jobId, { stage: targetStage, holdStatus });
  };

  const handleToggleCardCheckbox = (jobId, field) => {
    const job = db.jobs.find((j) => j.id === jobId);
    if (!job) return;
    handleUpdateJob(jobId, { [field]: !job[field] });
  };

  const handleCreateLead = (payload) => {
    setDb((prev) => {
      let customerId = payload.selectedCustomerId;
      let propertyId = payload.selectedPropertyId;
      const newCustomers = [...prev.customers];
      const newProperties = [...prev.properties];

      if (payload.mode === 'new_customer') {
        customerId = `cust-${Date.now()}`;
        newCustomers.push({
          id: customerId,
          ...payload.customer,
          notes: '',
        });
        propertyId = `prop-${Date.now()}`;
        newProperties.push({
          id: propertyId,
          customerId,
          address: payload.address,
          nickname: 'Primary Property',
        });
      } else if (!propertyId) {
        propertyId = `prop-${Date.now()}`;
        newProperties.push({
          id: propertyId,
          customerId,
          address: payload.address,
          nickname: 'Additional Property',
        });
      }

      const tpl = prev.serviceTemplates.find(
        (t) => t.id === payload.job.serviceTemplateId
      );

      const newJob = {
        id: `job-${Date.now().toString().slice(-4)}`,
        customerId,
        propertyId,
        title: payload.job.title,
        serviceTemplateId: payload.job.serviceTemplateId,
        stage: 'New Lead',
        holdStatus: '',
        nextAction: payload.job.nextAction,
        nextActionDue: payload.job.nextActionDue,
        depositChecked: false,
        materialsChecked: false,
        isInsurance: payload.job.isInsurance,
        insuranceClaimNum: payload.job.insuranceClaimNum,
        adjusterName: '',
        adjusterPhone: '',
        adjusterEmail: '',
        measurements: '',
        notes: payload.job.initialNote
          ? [
              {
                id: `n-${Date.now()}`,
                text: payload.job.initialNote,
                createdAt: new Date().toLocaleString([], {
                  month: 'short',
                  day: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                }),
                synced: isOnline,
              },
            ]
          : [],
        photos: [],
        estimate: {
          unitPricingMode: 'square',
          items: [],
          overheadPct: 10,
          hasUpgradeOption: false,
          upgradeLabel: '',
          upgradePriceDelta: 0,
          selectedOption: 'standard',
          depositPct: tpl ? tpl.defaultDepositPct : 40,
          signed: false,
          signedBy: '',
          signedAt: '',
          changeOrders: [],
        },
        payments: [],
        neatbooksSyncStatus: 'pending',
      };

      return {
        ...prev,
        customers: newCustomers,
        properties: newProperties,
        jobs: [newJob, ...prev.jobs],
      };
    });
  };

  const handleCreateNewJobAtProperty = (customerId, propertyId) => {
    const newJobId = `job-${Date.now().toString().slice(-4)}`;
    const tpl = db.serviceTemplates[0];
    const newJob = {
      id: newJobId,
      customerId,
      propertyId,
      title: 'New Exterior / Roof Project',
      serviceTemplateId: tpl.id,
      stage: 'New Lead',
      holdStatus: '',
      nextAction: 'Scope new project at existing property',
      nextActionDue: todayStr,
      depositChecked: false,
      materialsChecked: false,
      isInsurance: false,
      insuranceClaimNum: '',
      adjusterName: '',
      adjusterPhone: '',
      adjusterEmail: '',
      measurements: '',
      notes: [],
      photos: [],
      estimate: {
        unitPricingMode: 'square',
        items: [],
        overheadPct: 10,
        hasUpgradeOption: false,
        upgradeLabel: '',
        upgradePriceDelta: 0,
        selectedOption: 'standard',
        depositPct: tpl.defaultDepositPct,
        signed: false,
        signedBy: '',
        signedAt: '',
        changeOrders: [],
      },
      payments: [],
      neatbooksSyncStatus: 'pending',
    };

    setDb((prev) => ({ ...prev, jobs: [newJob, ...prev.jobs] }));
    setSelectedJobId(newJobId);
  };

  const selectedJob = db.jobs.find((j) => j.id === selectedJobId);
  const estimatorJob = db.jobs.find((j) => j.id === estimatorJobId);

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      <HeaderBar
        branding={db.branding}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenQuickLead={() => setIsQuickLeadOpen(true)}
        onOpenSuperAdmin={() => setIsSuperAdminOpen(true)}
        onExportBackup={() => exportDatabaseJson(db)}
        onResetDemo={() => {
          if (window.confirm('Reset sample Velox Exteriors demo data?')) {
            setDb(resetDemoDatabase());
          }
        }}
        isOnline={isOnline}
      />

      <TodayBanner
        jobs={db.jobs}
        customers={db.customers}
        properties={db.properties}
        activeFilter={todayFilter}
        setActiveFilter={setTodayFilter}
        onSelectJob={(id) => setSelectedJobId(id)}
        accentColor={db.branding.accentColor}
      />

      <main className="flex-1">
        <KanbanBoard
          jobs={filteredJobs}
          allJobs={db.jobs}
          customers={db.customers}
          properties={db.properties}
          onSelectJob={(id) => setSelectedJobId(id)}
          onMoveStage={handleMoveStage}
          onToggleCardCheckbox={handleToggleCardCheckbox}
          onOpenEstimator={(id) => setEstimatorJobId(id)}
          accentColor={db.branding.accentColor}
        />
      </main>

      <QuickLeadModal
        isOpen={isQuickLeadOpen}
        onClose={() => setIsQuickLeadOpen(false)}
        customers={db.customers}
        properties={db.properties}
        serviceTemplates={db.serviceTemplates}
        onCreateLead={handleCreateLead}
        accentColor={db.branding.accentColor}
      />

      {selectedJob && (
        <JobDetailModal
          job={selectedJob}
          allJobs={db.jobs}
          customer={db.customers.find((c) => c.id === selectedJob.customerId)}
          property={db.properties.find((p) => p.id === selectedJob.propertyId)}
          customerProperties={db.properties.filter(
            (p) => p.customerId === selectedJob.customerId
          )}
          serviceTemplates={db.serviceTemplates}
          onClose={() => setSelectedJobId(null)}
          onUpdateJob={handleUpdateJob}
          onSelectJob={(id) => setSelectedJobId(id)}
          onOpenEstimator={(id) => setEstimatorJobId(id)}
          onCreateNewJobAtProperty={handleCreateNewJobAtProperty}
          isOnline={isOnline}
          branding={db.branding}
        />
      )}

      {estimatorJob && (
        <EstimatorModal
          job={estimatorJob}
          customer={db.customers.find((c) => c.id === estimatorJob.customerId)}
          property={db.properties.find((p) => p.id === estimatorJob.propertyId)}
          serviceTemplates={db.serviceTemplates}
          branding={db.branding}
          onClose={() => setEstimatorJobId(null)}
          onUpdateJob={handleUpdateJob}
        />
      )}

      <SuperAdminModal
        isOpen={isSuperAdminOpen}
        onClose={() => setIsSuperAdminOpen(false)}
        branding={db.branding}
        setBranding={(newBranding) => setDb((prev) => ({ ...prev, branding: newBranding }))}
        serviceTemplates={db.serviceTemplates}
        setServiceTemplates={(newTemplates) =>
          setDb((prev) => ({ ...prev, serviceTemplates: newTemplates }))
        }
      />
    </div>
  );
}
