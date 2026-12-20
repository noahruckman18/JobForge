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
import React from 'react';
import { X, Keyboard } from 'lucide-react';

const SHORTCUT_GROUPS = [
  {
    title: 'Global Navigation & Search',
    items: [
      { keys: ['Ctrl', 'K'], macKeys: ['⌘', 'K'], desc: 'Open Command Palette (quick-jump to jobs, customers & tabs)' },
      { keys: ['/'], macKeys: ['/'], desc: 'Focus the top search bar immediately' },
      { keys: ['N'], macKeys: ['N'], desc: 'Open Quick Lead Capture (<60s)' },
      { keys: ['Ctrl', 'Shift', '?'], macKeys: ['⌘', 'Shift', '?'], desc: 'Open this Keyboard Shortcuts guide' },
      { keys: ['Alt', 'T'], macKeys: ['⌥', 'T'], desc: 'Start the interactive spotlight walkthrough tour (safe, won’t reopen tabs)' },
      { keys: ['Esc'], macKeys: ['Esc'], desc: 'Close any open modal, palette, or the Context Inspector' },
    ],
  },
  {
    title: 'Editing & History',
    items: [
      { keys: ['Ctrl', 'Z'], macKeys: ['⌘', 'Z'], desc: 'Undo last job update or stage change' },
      { keys: ['Ctrl', 'Y'], macKeys: ['⌘', 'Shift', 'Z'], desc: 'Redo last undone change' },
    ],
  },
];

export default function KeyboardShortcutsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-theme-surface border border-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-theme-bg border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-theme-card border border-theme-accent/40 flex items-center justify-center text-theme-accent">
              <Keyboard className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-extrabold text-sm sm:text-base text-white">
                Keyboard Shortcuts
              </h2>
              <p className="text-[11px] text-slate-400">
                Press <kbd className="px-1.5 py-0.5 rounded bg-theme-card border border-white/15 text-[10px] font-mono text-white">Ctrl+Shift+?</kbd> anytime to open this guide
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
            aria-label="Close shortcuts guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title} className="space-y-2">
              <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-theme-accent">
                {group.title}
              </h3>
              <div className="divide-y divide-white/5 rounded-xl bg-theme-card border border-white/10 overflow-hidden">
                {group.items.map((item) => (
                  <div
                    key={item.desc}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="text-slate-200 font-medium">{item.desc}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      {item.keys.map((k, idx) => (
                        <React.Fragment key={k}>
                          <kbd className="px-2 py-0.5 rounded-md bg-theme-surface border border-white/20 text-[10px] font-mono font-bold text-white shadow-sm">
                            {k}
                          </kbd>
                          {idx < item.keys.length - 1 && (
                            <span className="text-slate-500 text-[10px]">+</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-3 bg-theme-bg border-t border-white/10 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-theme-accent text-theme-accentText text-xs font-extrabold"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
