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
  Mail,
  Send,
  RefreshCw,
  FolderCheck,
  ShieldCheck,
  Search,
  Plus,
  Reply,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import {
  getGmailConfig,
  connectGoogleWorkspacePopup,
  ensureJobForgeLabel,
  fetchScopedJobForgeMessages,
  sendJobForgeGmail,
  saveGmailConfig,
} from '../services/gmailService';

export default function CrmInboxView({
  emails,
  onAddEmail,
  onMarkRead,
  jobs,
  customers,
  properties,
  branding,
  onSelectJob,
  setBoardView,
  setIsInspectorOpen,
  onOpenSuperAdmin,
  gmailAccessToken,
  setGmailAccessToken,
}) {
  const [selectedEmailId, setSelectedEmailId] = useState(emails[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'unread'
  const [replyText, setReplyText] = useState('');
  const [isComposeOpen, setIsComposeOpen] = useState(false);

  // Compose modal state
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [composeJobId, setComposeJobId] = useState('');

  const [isSyncing, setIsSyncing] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null);

  const gmailCfg = getGmailConfig();
  const isLiveConnected = Boolean(gmailAccessToken && gmailCfg.connectedEmail);

  const filteredEmails = emails.filter((em) => {
    if (filterMode === 'unread' && !em.unread) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      em.fromName?.toLowerCase().includes(q) ||
      em.fromEmail?.toLowerCase().includes(q) ||
      em.subject?.toLowerCase().includes(q) ||
      em.snippet?.toLowerCase().includes(q)
    );
  });

  const activeEmail =
    filteredEmails.find((e) => e.id === selectedEmailId) ||
    emails.find((e) => e.id === selectedEmailId) ||
    filteredEmails[0] ||
    null;

  const matchedJob = activeEmail?.jobId
    ? jobs.find((j) => j.id === activeEmail.jobId)
    : jobs.find((j) => {
        const cust = customers.find((c) => c.id === j.customerId);
        return (
          cust?.email?.toLowerCase() === activeEmail?.fromEmail?.toLowerCase() ||
          j.adjusterEmail?.toLowerCase() === activeEmail?.fromEmail?.toLowerCase()
        );
      });

  const handleSelectThread = (em) => {
    setSelectedEmailId(em.id);
    if (em.unread) onMarkRead(em.id);
  };

  const handleConnectAndSync = async () => {
    if (!gmailCfg.googleClientId) {
      onOpenSuperAdmin();
      return;
    }
    setIsSyncing(true);
    setStatusBanner(null);
    try {
      let token = gmailAccessToken;
      let emailAddr = gmailCfg.connectedEmail;
      if (!token) {
        const auth = await connectGoogleWorkspacePopup(gmailCfg.googleClientId);
        token = auth.accessToken;
        emailAddr = auth.emailAddress;
        setGmailAccessToken(token);
      }

      const labelObj = await ensureJobForgeLabel(token, gmailCfg.labelName || 'JobForge');
      saveGmailConfig({
        ...gmailCfg,
        connectedEmail: emailAddr,
        labelId: labelObj.id,
      });

      const liveMessages = await fetchScopedJobForgeMessages(token, labelObj.id, 25);
      liveMessages.forEach((msg) => {
        const matchingCustomer = customers.find(
          (c) => c.email?.toLowerCase() === msg.fromEmail?.toLowerCase()
        );
        const matchingJob = jobs.find(
          (j) =>
            j.customerId === matchingCustomer?.id ||
            j.adjusterEmail?.toLowerCase() === msg.fromEmail?.toLowerCase()
        );
        onAddEmail(
          {
            ...msg,
            direction:
              msg.fromEmail?.toLowerCase() === emailAddr?.toLowerCase()
                ? 'outbound'
                : 'inbound',
            customerId: matchingCustomer?.id || '',
            jobId: matchingJob?.id || '',
          },
          true
        );
      });

      setStatusBanner({
        type: 'success',
        text: `Synced ${liveMessages.length} email(s) exclusively from your "${
          gmailCfg.labelName || 'JobForge'
        }" Gmail folder (${emailAddr}). Personal inbox untouched.`,
      });
    } catch (err) {
      setStatusBanner({
        type: 'error',
        text: err.message || 'Could not sync Google Workspace folder.',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !activeEmail) return;

    const recipient =
      activeEmail.direction === 'outbound' ? activeEmail.toEmail : activeEmail.fromEmail;
    const replySubject = activeEmail.subject.startsWith('Re:')
      ? activeEmail.subject
      : `Re: ${activeEmail.subject}`;

    setIsSyncing(true);
    try {
      if (isLiveConnected) {
        await sendJobForgeGmail({
          accessToken: gmailAccessToken,
          labelId: gmailCfg.labelId,
          to: recipient,
          subject: replySubject,
          body: replyText.trim(),
          threadId: activeEmail.threadId,
          inReplyTo: activeEmail.messageIdHeader,
        });
      }

      const newMsg = {
        id: `em-${Date.now()}`,
        threadId: activeEmail.threadId || `th-${Date.now()}`,
        jobId: matchedJob?.id || activeEmail.jobId || '',
        customerId: activeEmail.customerId || '',
        direction: 'outbound',
        fromName: `${branding.ownerName} (${branding.companyName})`,
        fromEmail: gmailCfg.connectedEmail || branding.email,
        toEmail: recipient,
        subject: replySubject,
        snippet: replyText.trim().slice(0, 110),
        body: replyText.trim(),
        date: 'Just now',
        unread: false,
        labelName: gmailCfg.labelName || 'JobForge',
      };

      onAddEmail(newMsg, false);
      setSelectedEmailId(newMsg.id);
      setReplyText('');
      setStatusBanner({
        type: 'success',
        text: isLiveConnected
          ? `Reply sent via ${gmailCfg.connectedEmail} & tagged in "${gmailCfg.labelName}" folder.`
          : 'Reply logged in Demo Mode (Connect Google Workspace in Theme / Admin to send live).',
      });
    } catch (err) {
      setStatusBanner({ type: 'error', text: err.message });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSendNewCompose = async (e) => {
    e.preventDefault();
    if (!composeTo.trim() || !composeSubject.trim() || !composeBody.trim()) return;

    setIsSyncing(true);
    try {
      if (isLiveConnected) {
        await sendJobForgeGmail({
          accessToken: gmailAccessToken,
          labelId: gmailCfg.labelId,
          to: composeTo.trim(),
          subject: composeSubject.trim(),
          body: composeBody.trim(),
        });
      }

      const newMsg = {
        id: `em-${Date.now()}`,
        threadId: `th-${Date.now()}`,
        jobId: composeJobId || '',
        customerId: '',
        direction: 'outbound',
        fromName: `${branding.ownerName} (${branding.companyName})`,
        fromEmail: gmailCfg.connectedEmail || branding.email,
        toEmail: composeTo.trim(),
        subject: composeSubject.trim(),
        snippet: composeBody.trim().slice(0, 110),
        body: composeBody.trim(),
        date: 'Just now',
        unread: false,
        labelName: gmailCfg.labelName || 'JobForge',
      };

      onAddEmail(newMsg, false);
      setSelectedEmailId(newMsg.id);
      setIsComposeOpen(false);
      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
      setComposeJobId('');
      setStatusBanner({
        type: 'success',
        text: isLiveConnected
          ? `Email sent from ${gmailCfg.connectedEmail} & tagged in "${gmailCfg.labelName}" folder.`
          : 'Email composed in Demo Mode.',
      });
    } catch (err) {
      setStatusBanner({ type: 'error', text: err.message });
    } finally {
      setIsSyncing(false);
    }
  };

  const applyTemplateToCompose = (tplType) => {
    const selectedJob = jobs.find((j) => j.id === composeJobId);
    const cust = customers.find((c) => c.id === selectedJob?.customerId);
    const prop = properties.find((p) => p.id === selectedJob?.propertyId);
    const firstName = cust?.name?.split(' ')[0] || 'there';

    if (cust?.email && !composeTo) setComposeTo(cust.email);

    if (tplType === 'proposal') {
      setComposeSubject(
        `Proposal Ready: ${selectedJob?.title || 'Exterior Project'} — ${branding.companyName}`
      );
      setComposeBody(
        `Hi ${firstName},

Thank you for having ${branding.companyName} out to inspect ${
          prop?.address || 'your property'
        }. Your project proposal is ready for review.

Please reply directly to this email with any questions or let us know if you would like to lock in a spot on our production schedule.

Best,
${branding.ownerName}
${branding.companyName}
${branding.phone}`
      );
    } else if (tplType === 'adjuster') {
      if (selectedJob?.adjusterEmail) setComposeTo(selectedJob.adjusterEmail);
      setComposeSubject(
        `Claim #${selectedJob?.insuranceClaimNum || 'Pending'} — Inspection Photos & Measurements (${
          prop?.address || ''
        })`
      );
      setComposeBody(
        `Hello,

Attached/below are our field roof measurements and annotated damage documentation for ${
          cust?.name || 'the homeowner'
        } at ${prop?.address || 'the insured property'}.

Specs: ${
          selectedJob?.measurements || 'Full tear-off & architectural system replacement'
        }

Please confirm receipt so we can coordinate the build date.

Thank you,
${branding.ownerName}
${branding.companyName}`
      );
    } else if (tplType === 'schedule') {
      setComposeSubject(
        `Crew Schedule Confirmation — ${prop?.address?.split(',')[0] || 'Your Project'}`
      );
      setComposeBody(
        `Hi ${firstName},

Quick update from ${branding.companyName}: our installation crew is scheduled for ${
          selectedJob?.scheduledDate || 'this week'
        } at ${
          prop?.address || 'your property'
        }. Materials will be staged ahead of arrival.

Reply here or call ${
          branding.phone
        } if you need anything!

Best,
${branding.ownerName}`
      );
    }
  };

  return (
    <div className="flex-1 min-w-0 flex flex-col bg-theme-bg overflow-hidden">
      {/* Top Privacy & Folder Sync Banner */}
      <div className="px-4 py-3 bg-theme-surface/90 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-theme-card border border-theme-accent/40 flex items-center justify-center text-theme-accent">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xs sm:text-sm font-extrabold text-white">
                CRM Work Inbox — Filtered Folder Mode
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-extrabold text-emerald-300">
                <FolderCheck className="w-3 h-3" />
                Gmail Folder: &ldquo;{gmailCfg.labelName || 'JobForge'}&rdquo;
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold text-slate-300">
                <ShieldCheck className="w-3 h-3 text-[#00D2FF]" />
                {isLiveConnected
                  ? `Connected: ${gmailCfg.connectedEmail}`
                  : 'Demo Preview (Personal Inbox Isolated)'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Only emails moved or filtered into your <strong>{gmailCfg.labelName || 'JobForge'}</strong>{' '}
              folder appear here. All other emails stay strictly private in Gmail.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsComposeOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold shadow-md hover:brightness-110 transition"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>New Email</span>
          </button>

          <button
            type="button"
            onClick={handleConnectAndSync}
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-theme-card hover:brightness-125 border border-white/15 text-xs font-bold text-white transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-theme-accent ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isLiveConnected ? 'Sync Folder' : 'Connect Google Workspace'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSuperAdmin}
            title="Configure Google Workspace OAuth & Folder Label"
            className="p-2 rounded-xl bg-theme-card hover:brightness-125 border border-white/10 text-slate-300 hover:text-white"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {statusBanner && (
        <div
          className={`px-4 py-2 text-xs font-semibold flex items-center justify-between border-b ${
            statusBanner.type === 'error'
              ? 'bg-rose-950/70 text-rose-200 border-rose-500/30'
              : 'bg-emerald-950/70 text-emerald-200 border-emerald-500/30'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusBanner.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>{statusBanner.text}</span>
          </div>
          <button onClick={() => setStatusBanner(null)} className="text-slate-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Split Thread List + Reader Pane */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Thread List */}
        <div className="w-full md:w-[340px] lg:w-[370px] shrink-0 border-r border-white/10 bg-theme-surface/60 flex flex-col">
          <div className="p-3 border-b border-white/10 space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search JobForge folder..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-theme-card border border-white/10 text-xs text-white placeholder-slate-400"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setFilterMode('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                  filterMode === 'all'
                    ? 'bg-theme-accent text-theme-accentText'
                    : 'bg-theme-card text-slate-400'
                }`}
              >
                All Tagged ({emails.length})
              </button>
              <button
                onClick={() => setFilterMode('unread')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                  filterMode === 'unread'
                    ? 'bg-theme-accent text-theme-accentText'
                    : 'bg-theme-card text-slate-400'
                }`}
              >
                Unread ({emails.filter((e) => e.unread).length})
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-white/5">
            {filteredEmails.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No emails found in the &ldquo;{gmailCfg.labelName || 'JobForge'}&rdquo; folder.
              </div>
            ) : (
              filteredEmails.map((em) => {
                const isSelected = em.id === activeEmail?.id;
                return (
                  <button
                    key={em.id}
                    onClick={() => handleSelectThread(em)}
                    className={`w-full text-left p-3.5 transition space-y-1 ${
                      isSelected
                        ? 'bg-theme-card border-l-2 border-theme-accent'
                        : 'hover:bg-theme-card/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-xs text-white truncate flex items-center gap-1.5">
                        {em.unread && (
                          <span className="w-2 h-2 rounded-full bg-theme-accent shrink-0" />
                        )}
                        {em.direction === 'outbound' ? `To: ${em.toEmail}` : em.fromName}
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0">{em.date}</span>
                    </div>
                    <p className="text-xs font-bold text-slate-200 truncate">{em.subject}</p>
                    <p className="text-[11px] text-slate-400 line-clamp-2">{em.snippet}</p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Email Reader & Reply Composer */}
        <div className="hidden md:flex flex-1 flex-col min-w-0 bg-theme-bg">
          {activeEmail ? (
            <>
              <div className="p-5 border-b border-white/10 bg-theme-surface/50 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-extrabold text-white">{activeEmail.subject}</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      From: <strong className="text-slate-200">{activeEmail.fromName}</strong> (
                      {activeEmail.fromEmail}) &bull; To: {activeEmail.toEmail}
                    </p>
                  </div>

                  {matchedJob && (
                    <button
                      onClick={() => {
                        onSelectJob(matchedJob.id);
                        setBoardView('pipeline');
                        setIsInspectorOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-theme-card hover:brightness-125 border border-theme-accent/40 text-xs font-extrabold text-theme-accent shrink-0"
                    >
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>Open Job: {matchedJob.title}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                <div className="max-w-3xl rounded-2xl bg-theme-card border border-white/10 p-5 text-xs sm:text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {activeEmail.body}
                </div>
              </div>

              {/* Quick Reply Box */}
              <form
                onSubmit={handleSendReply}
                className="p-4 border-t border-white/10 bg-theme-surface space-y-2.5 shrink-0"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1 font-bold text-slate-300">
                    <Reply className="w-3.5 h-3.5 text-theme-accent" />
                    Reply via {gmailCfg.connectedEmail || branding.email} (Auto-tagged to &ldquo;
                    {gmailCfg.labelName || 'JobForge'}&rdquo;)
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write your reply to the customer or insurance adjuster..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-theme-card border border-white/15 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-theme-accent"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSyncing || !replyText.trim()}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold shadow-md hover:brightness-110 disabled:opacity-50 transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Reply</span>
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-500">
              Select an email thread on the left to read or reply.
            </div>
          )}
        </div>
      </div>

      {/* New Email Compose Modal */}
      {isComposeOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-theme-surface text-slate-100 rounded-2xl shadow-2xl border border-white/15 w-full max-w-xl overflow-hidden">
            <div className="px-5 py-4 bg-theme-bg border-b border-white/10 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-sm sm:text-base text-white">
                  New Email from {branding.companyName}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Sends via Google Workspace &amp; auto-tags in &ldquo;{gmailCfg.labelName || 'JobForge'}&rdquo;
                </p>
              </div>
              <button
                onClick={() => setIsComposeOpen(false)}
                className="p-1.5 rounded-xl bg-white/10 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendNewCompose} className="p-5 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Link to Active Job (Optional)
                  </label>
                  <select
                    value={composeJobId}
                    onChange={(e) => {
                      const jId = e.target.value;
                      setComposeJobId(jId);
                      const j = jobs.find((x) => x.id === jId);
                      const c = customers.find((x) => x.id === j?.customerId);
                      if (c?.email) setComposeTo(c.email);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-xs text-white"
                  >
                    <option value="">-- Select Job / Customer --</option>
                    {jobs.map((j) => {
                      const c = customers.find((x) => x.id === j.customerId);
                      return (
                        <option key={j.id} value={j.id}>
                          {c?.name} — {j.title}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Quick Fill Contractor Template
                  </label>
                  <div className="flex gap-1.5">
                    {[
                      { id: 'proposal', label: 'Proposal' },
                      { id: 'adjuster', label: 'Adjuster' },
                      { id: 'schedule', label: 'Schedule' },
                    ].map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => applyTemplateToCompose(tpl.id)}
                        className="flex-1 py-2 px-2 rounded-xl bg-theme-card hover:brightness-125 border border-white/10 text-[11px] font-bold text-theme-accent inline-flex items-center justify-center gap-1"
                      >
                        <Sparkles className="w-3 h-3" />
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">To *</label>
                <input
                  required
                  type="email"
                  value={composeTo}
                  onChange={(e) => setComposeTo(e.target.value)}
                  placeholder="customer@example.com or adjuster@carrier.com"
                  className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Subject *</label>
                <input
                  required
                  type="text"
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  placeholder="Roof Estimate / Project Update..."
                  className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Message *</label>
                <textarea
                  required
                  rows={5}
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  placeholder="Write your email..."
                  className="w-full px-3 py-2 rounded-xl bg-theme-card border border-white/10 text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsComposeOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSyncing}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold shadow-md"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Email</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
