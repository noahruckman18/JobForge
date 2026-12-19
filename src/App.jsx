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
import React, { useEffect, useMemo, useState } from 'react';
import HeaderBar from './components/HeaderBar';
import LeftDockRail from './components/LeftDockRail';
import SplitKanbanBoard from './components/SplitKanbanBoard';
import ScheduleCalendarView from './components/ScheduleCalendarView';
import CrmInboxView from './components/CrmInboxView';
import ContextInspectorPane from './components/ContextInspectorPane';
import QuickLeadModal from './components/QuickLeadModal';
import EstimatorModal from './components/EstimatorModal';
import SettingsPageView from './components/SettingsPageView';
import DeveloperInfoModal from './components/DeveloperInfoModal';
import DeveloperLandingPage from './components/DeveloperLandingPage';
import TutorialWizardModal from './components/TutorialWizardModal';
import SuperAdminPortalView from './components/SuperAdminPortalView';
import CustomerPortalView from './components/CustomerPortalView';
import CrewFieldView from './components/CrewFieldView';
import AnalyticsDashboardView from './components/AnalyticsDashboardView';
import CommandPaletteModal from './components/CommandPaletteModal';
import CustomerDirectoryView from './components/CustomerDirectoryView';
import KeyboardShortcutsModal from './components/KeyboardShortcutsModal';
import PageHelpModal from './components/PageHelpModal';
import ErrorBoundary from './components/ErrorBoundary';
import SubcontractorComplianceView from './components/SubcontractorComplianceView';
import LeadAutomationCsvView from './components/LeadAutomationCsvView';
import {
  loadDatabase,
  saveDatabase,
  resetDemoDatabase,
  exportDatabaseJson,
  pushNeatbooksJobClosed,
  pushNeatbooksReversal,
  hasCompletedTutorial,
  markTutorialCompleted,
} from './services/dataAdapter';
import { applyThemeToDocument } from './utils/themeEngine';

export default function App() {
  const [db, setDb] = useState(() => loadDatabase());
  const [searchQuery, setSearchQuery] = useState('');
  const [todayFilter, setTodayFilter] = useState('all');
  const [boardView, setBoardView] = useState('pipeline');
  const [activePage, setActivePage] = useState('workspace');
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  const [isQuickLeadOpen, setIsQuickLeadOpen] = useState(false);
  const [isDeveloperInfoOpen, setIsDeveloperInfoOpen] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState(() => !hasCompletedTutorial());

  const [selectedJobId, setSelectedJobId] = useState(() => loadDatabase().jobs[0]?.id || null);
  const [isInspectorOpen, setIsInspectorOpen] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1280);
  const [estimatorJobId, setEstimatorJobId] = useState(null);
  const [portalJobId, setPortalJobId] = useState(null);
  const [tourEstimatorTab, setTourEstimatorTab] = useState(null);
  const [tourSettingsTab, setTourSettingsTab] = useState(null);
  const [tourStepIndex, setTourStepIndex] = useState(0);
  const [isPageHelpOpen, setIsPageHelpOpen] = useState(false);
  const [gmailAccessToken, setGmailAccessToken] = useState('');
  const [toast, setToast] = useState(null);
  const [undoToast, setUndoToast] = useState(null);
  const [isCmdOpen, setIsCmdOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [activities, setActivities] = useState([]);
  const [historyPast, setHistoryPast] = useState([]);
  const [historyFuture, setHistoryFuture] = useState([]);

  useEffect(() => {
    saveDatabase(db);
  }, [db]);

  useEffect(() => {
    applyThemeToDocument(db.branding);
  }, [db.branding]);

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

  const handleApplyTourAction = (action) => {
    if (!action) return;
    if (action.page) setActivePage(action.page);
    if (action.boardView) setBoardView(action.boardView);
    if (typeof action.inspector === 'boolean') setIsInspectorOpen(action.inspector);
    if (action.estimator) {
      const targetJob = selectedJobId || db.jobs[0]?.id;
      if (targetJob) {
        setSelectedJobId(targetJob);
        setEstimatorJobId(targetJob);
      }
      setTourEstimatorTab(action.estimatorTab || 'calculator');
    } else if (action.estimator === false) {
      setEstimatorJobId(null);
      setTourEstimatorTab(null);
    }
    if (action.settingsTab) {
      setTourSettingsTab(action.settingsTab);
    } else {
      setTourSettingsTab(null);
    }
  };

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone });
    setActivities((prev) => [{ id: `act-${Date.now()}`, text: message, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }, ...prev.slice(0, 29)]);
    setTimeout(() => setToast(null), 3200);
  };

  const pushUndoSnapshot = (prevDb, label) => {
    setHistoryPast((past) => [...past.slice(-24), { snapshot: prevDb, label }]);
    setHistoryFuture([]);
    setUndoToast({ label });
    if (window.__jfUndoTimer) clearTimeout(window.__jfUndoTimer);
    window.__jfUndoTimer = setTimeout(() => setUndoToast(null), 3000);
  };

  const handleUndo = () => {
    setHistoryPast((past) => {
      if (past.length === 0) return past;
      const last = past[past.length - 1];
      setHistoryFuture((fut) => [{ snapshot: db, label: last.label }, ...fut.slice(0, 24)]);
      setDb(last.snapshot);
      setUndoToast(null);
      showToast(`Undid: ${last.label}`, 'amber');
      return past.slice(0, -1);
    });
  };

  const handleRedo = () => {
    setHistoryFuture((fut) => {
      if (fut.length === 0) return fut;
      const next = fut[0];
      setHistoryPast((past) => [...past.slice(-24), { snapshot: db, label: next.label }]);
      setDb(next.snapshot);
      showToast(`Redid: ${next.label}`, 'success');
      return fut.slice(1);
    });
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCmdOpen((v) => !v);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (!isInput) {
          e.preventDefault();
          handleUndo();
        }
        return;
      }
      if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z')
      ) {
        if (!isInput) {
          e.preventDefault();
          handleRedo();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === '?' || e.key === '/')) {
        e.preventDefault();
        setIsShortcutsOpen((v) => !v);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        setTourStepIndex(0);
        setIsTutorialOpen(true);
        return;
      }
      if (e.key === 'Escape') {
        setIsCmdOpen(false);
        setIsShortcutsOpen(false);
        setIsPageHelpOpen(false);
        setIsQuickLeadOpen(false);
        setIsInspectorOpen(false);
        return;
      }
      if (!isInput && e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setIsQuickLeadOpen(true);
      }
      if (!isInput && e.key === '/') {
        e.preventDefault();
        document.querySelector('input[placeholder*="Search name"]')?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });


  const handleAddEmail = (emailObj, dedupeById = false) => {
    setDb((prev) => {
      const existing = prev.emails || [];
      if (dedupeById && existing.some((e) => e.id === emailObj.id)) {
        return prev;
      }
      return { ...prev, emails: [emailObj, ...existing] };
    });
  };

  const handleMarkEmailRead = (emailId) => {
    setDb((prev) => ({
      ...prev,
      emails: (prev.emails || []).map((e) =>
        e.id === emailId ? { ...e, unread: false } : e
      ),
    }));
  };

  const unreadEmailCount = (db.emails || []).filter((e) => e.unread).length;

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
          job.assignedCrew,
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
      pushUndoSnapshot(prev, patch.stage ? `Moved job to ${patch.stage}` : 'Updated job');
      const updatedJobs = prev.jobs.map((j) => {
        if (j.id !== jobId) return j;
        const merged = { ...j, ...patch };
        const customer = prev.customers.find((c) => c.id === merged.customerId);
        const property = prev.properties.find((p) => p.id === merged.propertyId);

        // DIRECT AUTO-SYNC: Entering Paid & Closed pushes straight to Neatbooks (no queue)
        if (patch.stage === 'Paid & Closed' && j.stage !== 'Paid & Closed') {
          pushNeatbooksJobClosed(merged, customer, property, prev.branding);
          merged.neatbooksSyncStatus = 'synced';
          showToast(`Marked "${merged.title}" as Paid & Closed`, 'success');
        }

        // SILENT AUTOMATIC REVERSING ENTRY: Pulling back from Paid & Closed fires offsetting negative entries silently
        if (
          j.stage === 'Paid & Closed' &&
          patch.stage &&
          patch.stage !== 'Paid & Closed'
        ) {
          pushNeatbooksReversal(
            merged,
            customer,
            property,
            prev.branding,
            j.stage,
            patch.stage
          );
          merged.neatbooksSyncStatus = 'reversed';
          showToast(`Reopened "${merged.title}"`, 'amber');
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
    const newJobId = `job-${Date.now().toString().slice(-4)}`;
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
          aerialImageUrl:
            'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=80',
          roofSquares: 'TBD',
          roofPitch: 'TBD',
        });
      } else if (!propertyId) {
        propertyId = `prop-${Date.now()}`;
        newProperties.push({
          id: propertyId,
          customerId,
          address: payload.address,
          nickname: 'Additional Property',
          aerialImageUrl:
            'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=80',
          roofSquares: 'TBD',
          roofPitch: 'TBD',
        });
      }

      const tpl = prev.serviceTemplates.find(
        (t) => t.id === payload.job.serviceTemplateId
      );

      const newJob = {
        id: newJobId,
        customerId,
        propertyId,
        title: payload.job.title,
        serviceTemplateId: payload.job.serviceTemplateId,
        stage: 'New Lead',
        holdStatus: '',
        nextAction: payload.job.nextAction,
        nextActionDue: payload.job.nextActionDue,
        scheduledDate: payload.job.nextActionDue,
        assignedCrew: 'Owner Inspection / Sales',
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
        actualExpenses: [],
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
    setSelectedJobId(newJobId);
    setIsInspectorOpen(true);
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
      scheduledDate: todayStr,
      assignedCrew: 'Owner Inspection / Sales',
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
      actualExpenses: [],
      payments: [],
      neatbooksSyncStatus: 'pending',
    };

    setDb((prev) => ({ ...prev, jobs: [newJob, ...prev.jobs] }));
    setSelectedJobId(newJobId);
    setIsInspectorOpen(true);
  };

  if (activePage === 'settings') {
    return (
      <>
      <SettingsPageView
        branding={db.branding}
        setBranding={(newBranding) => setDb((prev) => ({ ...prev, branding: newBranding }))}
        serviceTemplates={db.serviceTemplates}
        pricebook={db.pricebook || []}
        setPricebook={(newPb) => setDb((prev) => ({ ...prev, pricebook: newPb }))}
        setServiceTemplates={(newTemplates) =>
          setDb((prev) => ({ ...prev, serviceTemplates: newTemplates }))
        }
        onRerunTutorial={() => setIsTutorialOpen(true)}
        onExportBackup={() => exportDatabaseJson(db)}
        onResetDemo={() => {
          if (window.confirm('Reset sample demo data & theme?')) {
            const fresh = resetDemoDatabase();
            setDb(fresh);
            setSelectedJobId(fresh.jobs[0]?.id || null);
          }
        }}
        tourTab={tourSettingsTab}
        onBackToWorkspace={() => {
          setActivePage('workspace');
          window.scrollTo(0, 0);
        }}
      />
      <TutorialWizardModal
        isOpen={isTutorialOpen}
        stepIndex={tourStepIndex}
        setStepIndex={setTourStepIndex}
        onClose={() => {
          markTutorialCompleted(true);
          setIsTutorialOpen(false);
        }}
        onApplyStepAction={handleApplyTourAction}
      />
      </>
    );
  }

  if (activePage === 'customer_portal' && portalJobId) {
    const pJob = db.jobs.find((j) => j.id === portalJobId) || db.jobs[0];
    return (
      <CustomerPortalView
        job={pJob}
        customer={db.customers.find((c) => c.id === pJob?.customerId)}
        property={db.properties.find((p) => p.id === pJob?.propertyId)}
        template={db.serviceTemplates.find((t) => t.id === pJob?.serviceTemplateId)}
        branding={db.branding}
        onUpdateJob={handleUpdateJob}
        onBackToWorkspace={() => setActivePage('workspace')}
      />
    );
  }

  if (activePage === 'crew_view') {
    return (
      <CrewFieldView
        jobs={db.jobs}
        properties={db.properties}
        branding={db.branding}
        onUpdateJob={handleUpdateJob}
        onExitCrewMode={() => setActivePage('workspace')}
      />
    );
  }

  if (activePage === 'admin_portal') {
    return (
      <>
      <SuperAdminPortalView
        onBackToWorkspace={() => {
          setActivePage('workspace');
          window.scrollTo(0, 0);
        }}
      />
      <TutorialWizardModal
        isOpen={isTutorialOpen}
        stepIndex={tourStepIndex}
        setStepIndex={setTourStepIndex}
        onClose={() => {
          markTutorialCompleted(true);
          setIsTutorialOpen(false);
        }}
        onApplyStepAction={handleApplyTourAction}
      />
      </>
    );
  }

  if (activePage === 'ntb_inquiry') {
    return (
      <>
      <DeveloperLandingPage
        onBackToWorkspace={() => {
          setActivePage('workspace');
          window.scrollTo(0, 0);
        }}
      />
      <TutorialWizardModal
        isOpen={isTutorialOpen}
        stepIndex={tourStepIndex}
        setStepIndex={setTourStepIndex}
        onClose={() => {
          markTutorialCompleted(true);
          setIsTutorialOpen(false);
        }}
        onApplyStepAction={handleApplyTourAction}
      />
      </>
    );
  }

  const selectedJob = db.jobs.find((j) => j.id === selectedJobId) || db.jobs[0];
  const estimatorJob = db.jobs.find((j) => j.id === estimatorJobId);

  return (
    <ErrorBoundary>
    <div className="min-h-screen flex flex-col bg-theme-bg text-slate-100">
      <HeaderBar
        branding={db.branding}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        jobs={db.jobs}
        todayFilter={todayFilter}
        setTodayFilter={setTodayFilter}
        onOpenQuickLead={() => setIsQuickLeadOpen(true)}
        onExportBackup={() => exportDatabaseJson(db)}
        onResetDemo={() => {
          if (window.confirm('Reset sample demo data & theme?')) {
            const fresh = resetDemoDatabase();
            setDb(fresh);
            setSelectedJobId(fresh.jobs[0]?.id || null);

          }
        }}
        isOnline={isOnline}
        activities={activities}
        onOpenPageHelp={() => setIsPageHelpOpen(true)}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <LeftDockRail
          boardView={boardView}
          setBoardView={setBoardView}
          jobs={db.jobs}
          unreadEmailCount={unreadEmailCount}
          onOpenQuickLead={() => setIsQuickLeadOpen(true)}
          onOpenSettings={() => { setActivePage('settings'); window.scrollTo(0, 0); }}
          onOpenCrewView={() => setActivePage('crew_view')}
          onOpenAdminPortal={() => {
            setActivePage('admin_portal');
            window.scrollTo(0, 0);
          }}
          onOpenDeveloperInfo={() => setIsDeveloperInfoOpen(true)}
        />

        {boardView === 'inbox' ? (
          <CrmInboxView
            emails={db.emails || []}
            onAddEmail={handleAddEmail}
            onMarkRead={handleMarkEmailRead}
            jobs={db.jobs}
            customers={db.customers}
            properties={db.properties}
            branding={db.branding}
            onSelectJob={(id) => setSelectedJobId(id)}
            setBoardView={setBoardView}
            setIsInspectorOpen={setIsInspectorOpen}
            onOpenSuperAdmin={() => { setActivePage('settings'); window.scrollTo(0, 0); }}
            gmailAccessToken={gmailAccessToken}
            setGmailAccessToken={setGmailAccessToken}
          />
        ) : boardView === 'customers' ? (
          <CustomerDirectoryView
            customers={db.customers}
            properties={db.properties}
            jobs={db.jobs}
            onSelectJob={(id) => setSelectedJobId(id)}
            setBoardView={setBoardView}
            setIsInspectorOpen={setIsInspectorOpen}
          />
        ) : boardView === 'subcontractors' ? (
          <SubcontractorComplianceView
            subcontractors={db.subcontractors || []}
            setSubcontractors={(nextSubs) => setDb((prev) => ({ ...prev, subcontractors: nextSubs }))}
            jobs={db.jobs}
            branding={db.branding}
          />
        ) : boardView === 'automations' ? (
          <LeadAutomationCsvView
            jobs={db.jobs}
            customers={db.customers}
            branding={db.branding}
            onImportCsvRows={(rows) => {
              setDb((prev) => {
                const newCustomers = [...prev.customers];
                const newProperties = [...prev.properties];
                const newJobs = [...prev.jobs];
                rows.forEach((r, idx) => {
                  const cid = `cust-imp-${Date.now()}-${idx}`;
                  const pid = `prop-imp-${Date.now()}-${idx}`;
                  const jid = `job-imp-${Date.now()}-${idx}`;
                  newCustomers.push({ id: cid, name: r.name, customerType: 'Homeowner', phone: r.phone, email: '', leadSource: 'CSV Import', notes: '' });
                  newProperties.push({ id: pid, customerId: cid, address: r.address, nickname: 'Imported Property', aerialImageUrl: '', roofSquares: 'TBD', roofPitch: 'TBD' });
                  newJobs.unshift({
                    id: jid, customerId: cid, propertyId: pid, title: r.title, serviceTemplateId: r.defaultTemplateId,
                    stage: r.stage || 'New Lead', holdStatus: '', nextAction: 'Review imported job', nextActionDue: r.due, scheduledDate: r.due,
                    assignedCrew: 'Unassigned', depositChecked: false, materialsChecked: false, isInsurance: false, insuranceClaimNum: '',
                    adjusterName: '', adjusterPhone: '', adjusterEmail: '', measurements: '', notes: [], photos: [],
                    estimate: { unitPricingMode: 'flat', items: r.value > 0 ? [{ id: `ei-${jid}`, description: r.title, unit: 'flat', quantity: 1, wastePct: 0, materialCost: 0, subLaborCost: 0, sellingPrice: r.value }] : [], overheadPct: 10, hasUpgradeOption: false, depositPct: 40, signed: false, changeOrders: [] },
                    actualExpenses: [], payments: [], neatbooksSyncStatus: 'pending',
                  });
                });
                return { ...prev, customers: newCustomers, properties: newProperties, jobs: newJobs };
              });
              showToast(`Imported ${rows.length} job(s) from CSV`, 'success');
            }}
          />
        ) : boardView === 'analytics' ? (
          <AnalyticsDashboardView
            jobs={db.jobs}
            customers={db.customers}
            branding={db.branding}
            onSelectJob={(id) => setSelectedJobId(id)}
            setBoardView={setBoardView}
            setIsInspectorOpen={setIsInspectorOpen}
          />
        ) : boardView === 'schedule' ? (
          <ScheduleCalendarView
            jobs={filteredJobs}
            customers={db.customers}
            properties={db.properties}
            selectedJobId={selectedJob?.id}
            onSelectJob={(id) => setSelectedJobId(id)}
            onUpdateJob={handleUpdateJob}
            setIsInspectorOpen={setIsInspectorOpen}
            branding={db.branding}
          />
        ) : (
          <SplitKanbanBoard
            jobs={filteredJobs}
            allJobs={db.jobs}
            customers={db.customers}
            properties={db.properties}
            selectedJobId={selectedJob?.id}
            onSelectJob={(id) => setSelectedJobId(id)}
            onMoveStage={handleMoveStage}
            onToggleCardCheckbox={handleToggleCardCheckbox}
            boardView={boardView}
            setBoardView={setBoardView}
            isInspectorOpen={isInspectorOpen}
            setIsInspectorOpen={setIsInspectorOpen}
            onOpenDeveloperInfo={() => setIsDeveloperInfoOpen(true)}
            branding={db.branding}
          />
        )}

        {selectedJob && (
          <ContextInspectorPane
            job={selectedJob}
            allJobs={db.jobs}
            customer={db.customers.find((c) => c.id === selectedJob.customerId)}
            property={db.properties.find((p) => p.id === selectedJob.propertyId)}
            customerProperties={db.properties.filter(
              (p) => p.customerId === selectedJob.customerId
            )}
            serviceTemplates={db.serviceTemplates}
            isOpen={isInspectorOpen}
            onClose={() => setIsInspectorOpen(false)}
            onUpdateJob={handleUpdateJob}
            onSelectJob={(id) => setSelectedJobId(id)}
            onOpenEstimator={(id) => setEstimatorJobId(id)}
            onCreateNewJobAtProperty={handleCreateNewJobAtProperty}
            isOnline={isOnline}
            branding={db.branding}
            emails={db.emails || []}
            onAddEmail={handleAddEmail}
            onOpenCustomerPortal={(id) => {
              setPortalJobId(id);
              setActivePage('customer_portal');
            }}
          />
        )}
      </div>

      <QuickLeadModal
        isOpen={isQuickLeadOpen}
        onClose={() => setIsQuickLeadOpen(false)}
        customers={db.customers}
        properties={db.properties}
        serviceTemplates={db.serviceTemplates}
        onCreateLead={handleCreateLead}
      />

      {estimatorJob && (
        <EstimatorModal
          job={estimatorJob}
          customer={db.customers.find((c) => c.id === estimatorJob.customerId)}
          property={db.properties.find((p) => p.id === estimatorJob.propertyId)}
          serviceTemplates={db.serviceTemplates}
          branding={db.branding}
          tourTab={tourEstimatorTab}
          onClose={() => setEstimatorJobId(null)}
          onUpdateJob={handleUpdateJob}
        />
      )}



      <DeveloperInfoModal
        isOpen={isDeveloperInfoOpen}
        onClose={() => setIsDeveloperInfoOpen(false)}
        onOpenBrandStudio={() => { setActivePage('settings'); window.scrollTo(0, 0); }}
        onOpenInquiryPage={() => {
          setActivePage('ntb_inquiry');
          window.scrollTo(0, 0);
        }}
      />



      <TutorialWizardModal
        isOpen={isTutorialOpen}
        stepIndex={tourStepIndex}
        setStepIndex={setTourStepIndex}
        onClose={() => {
          markTutorialCompleted(true);
          setIsTutorialOpen(false);
        }}
        onApplyStepAction={handleApplyTourAction}
      />
      <PageHelpModal
        isOpen={isPageHelpOpen}
        onClose={() => setIsPageHelpOpen(false)}
        pageKey={activePage === 'workspace' ? boardView : activePage}
        onStartFullTour={() => {
          setTourStepIndex(0);
          setIsTutorialOpen(true);
        }}
      />
      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      <CommandPaletteModal
        isOpen={isCmdOpen}
        onClose={() => setIsCmdOpen(false)}
        jobs={db.jobs}
        customers={db.customers}
        onSelectJob={(id) => setSelectedJobId(id)}
        setBoardView={setBoardView}
        onOpenQuickLead={() => setIsQuickLeadOpen(true)}
        onOpenSettings={() => { setActivePage('settings'); window.scrollTo(0, 0); }}
        setIsInspectorOpen={setIsInspectorOpen}
      />

      {undoToast && (
        <div className="fixed bottom-16 md:bottom-5 left-4 md:left-24 z-50 px-4 py-2.5 rounded-xl bg-theme-card border border-theme-accent/60 shadow-2xl text-xs font-extrabold text-white flex items-center gap-3">
          <span className="truncate max-w-[200px]">{undoToast.label}</span>
          <button
            type="button"
            onClick={handleUndo}
            className="px-2.5 py-1 rounded-lg bg-theme-accent text-theme-accentText text-[11px] font-black hover:brightness-110"
          >
            Undo (Ctrl+Z)
          </button>
        </div>
      )}

      {toast && (
        <div
          className={`fixed bottom-16 md:bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl shadow-2xl border text-xs font-extrabold flex items-center gap-2 transition-all ${
            toast.tone === 'amber'
              ? 'bg-amber-950/95 border-amber-500/50 text-amber-200'
              : 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              toast.tone === 'amber' ? 'bg-amber-400' : 'bg-emerald-400'
            }`}
          />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
    </ErrorBoundary>
  );
}
