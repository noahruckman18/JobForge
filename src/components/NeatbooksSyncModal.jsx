import React, { useState } from 'react';
import {
  X,
  ArrowLeftRight,
  CheckCircle2,
  Copy,
  Check,
  Trash2,
  Database,
  DollarSign,
} from 'lucide-react';
import {
  getNeatbooksOutbox,
  clearNeatbooksOutboxItem,
} from '../services/dataAdapter';

export default function NeatbooksSyncModal({ isOpen, onClose, jobs, onUpdateJob }) {
  const [outbox, setOutbox] = useState(() => getNeatbooksOutbox());
  const [copiedId, setCopiedId] = useState(null);

  if (!isOpen) return null;

  const refreshOutbox = () => setOutbox(getNeatbooksOutbox());

  const handleCopyPayload = (item) => {
    navigator.clipboard.writeText(JSON.stringify(item, null, 2));
    setCopiedId(item.crmJobId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleMarkVerified = (crmJobId) => {
    const updated = clearNeatbooksOutboxItem(crmJobId);
    setOutbox(updated);
    onUpdateJob(crmJobId, { neatbooksSyncStatus: 'synced' });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-[#0B1220] text-slate-100 rounded-2xl shadow-2xl border border-emerald-500/30 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="px-5 py-4 bg-[#0F172A] border-b border-white/10 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-extrabold text-sm sm:text-base text-white">
                Neatbooks Verification Tunnel &amp; Sync Outbox
              </h2>
              <p className="text-[11px] text-slate-400">
                Completed &amp; Paid jobs queued for one-click import into Neatbooks (NTB Financial)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="p-3.5 rounded-2xl bg-[#111A2E] border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <Database className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Whenever a job moves to <strong className="text-white">Paid &amp; Closed</strong>,
                its customer, job site, collected payments, and actual expenses queue here with{' '}
                <code className="text-emerald-300">crmJobId</code> deduplication.
              </span>
            </div>
            <button
              onClick={refreshOutbox}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 font-bold text-slate-200"
            >
              Refresh Queue ({outbox.length})
            </button>
          </div>

          {outbox.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-white/15 rounded-2xl space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <p className="text-sm font-bold text-white">Neatbooks Sync Outbox is Clear</p>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Move any job to <strong>Paid &amp; Closed</strong> on the pipeline board to queue
                a verified accounting payload for Neatbooks.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {outbox.map((item) => (
                <div
                  key={item.crmJobId}
                  className="p-4 rounded-2xl bg-[#111A2E] border border-emerald-500/25 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                          Pending Neatbooks Verification
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          ID: {item.crmJobId}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-sm text-white mt-1">
                        {item.jobSite?.siteName} — {item.customer?.name}
                      </h3>
                      <p className="text-xs text-slate-400">{item.jobSite?.address}</p>
                    </div>

                    <div className="text-right">
                      <p className="text-[10px] uppercase font-bold text-slate-400">
                        Contract Value
                      </p>
                      <p className="text-base font-black text-emerald-400 flex items-center justify-end gap-0.5">
                        <DollarSign className="w-4 h-4" />
                        {Number(item.jobSite?.contractAmount || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs bg-[#0B1220] p-2.5 rounded-xl border border-white/5">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Payments Logged</span>
                      <strong className="text-white">
                        {item.incomePayments?.length || 0} receipt(s)
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Actual Expenses</span>
                      <strong className="text-white">
                        {item.expenses?.length || 0} item(s)
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Est. Materials/Sub</span>
                      <strong className="text-slate-200">
                        $
                        {(
                          Number(item.estimatedSuppliesCost || 0) +
                          Number(item.estimatedSubLaborCost || 0)
                        ).toLocaleString()}
                      </strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyPayload(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-slate-200"
                    >
                      {copiedId === item.crmJobId ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>JSON Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Tunnel JSON</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleMarkVerified(item.crmJobId)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-extrabold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Verified in Neatbooks</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
            <span>Supabase SQL schema included in `supabase/schema.sql`</span>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 font-bold text-white"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
