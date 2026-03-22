'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, Command, Plus } from 'lucide-react';
import { globalStats } from '@/lib/data';
import { AccountNode } from '@/lib/types';
import BubbleViz from '@/components/BubbleViz';
import DetailPanel from '@/components/DetailPanel';
import SummaryCard from '@/components/SummaryCard';
import CommandBar from '@/components/CommandBar';
import AddSourceModal from '@/components/AddSourceModal';

export default function App() {
  const [selected, setSelected] = useState<AccountNode | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [addSourceOpen, setAddSourceOpen] = useState(false);
  const [extraAccounts, setExtraAccounts] = useState<AccountNode[]>([]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCmdOpen((o) => !o);
      }
      if (e.key === 'Escape' && !cmdOpen) setSelected(null);
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [cmdOpen]);

  const scoreColor =
    globalStats.globalHealthScore >= 70 ? '#10b981'
    : globalStats.globalHealthScore >= 50 ? '#f59e0b'
    : '#ef4444';

  return (
    <div className="h-screen bg-white flex flex-col overflow-hidden">

      {/* ── Header ── */}
      <header className="flex items-center justify-between px-8 h-14 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
            <Layers size={13} className="text-white" />
          </div>
          <span className="font-semibold text-slate-900 tracking-tight">
            De<span className="text-indigo-600">cluttr</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAddSourceOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:border-emerald-300 hover:bg-emerald-50 transition-all group"
          >
            <Plus size={11} className="text-slate-400 group-hover:text-emerald-500 transition-colors" />
            <span className="text-xs text-slate-500 group-hover:text-emerald-600 transition-colors">Add source</span>
          </button>
          <button
            onClick={() => setCmdOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50 transition-all group"
          >
            <Command size={11} className="text-slate-400 group-hover:text-indigo-500 transition-colors" />
            <span className="text-xs text-slate-500 group-hover:text-indigo-600 transition-colors">Ask AI agent</span>
            <kbd className="text-[9px] text-slate-400 border border-slate-200 bg-white rounded px-1.5 py-0.5 font-mono">⌘K</kbd>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <motion.span
            className="w-2 h-2 rounded-full"
            style={{ background: scoreColor }}
            animate={{ opacity: [1, 0.4, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <span className="text-sm font-bold tabular-nums" style={{ color: scoreColor }}>
            {globalStats.globalHealthScore}
          </span>
          <span className="text-xs text-slate-400">grid health</span>
        </div>
      </header>

      {/* ── Hero text ── */}
      <div className="px-8 pt-6 pb-4 shrink-0">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight leading-none">
            <motion.span
              style={{ color: '#ef4444' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
            >127 GB</motion.span>
            <span className="text-slate-800"> of dark data</span>
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            across 5 cloud accounts ·{' '}
            <span className="text-red-500 font-medium">3 need attention</span> · +8.2%/mo growth
          </p>
        </motion.div>
      </div>

      {/* ── Main 2-col layout ── */}
      <div className="flex-1 px-8 pb-8 min-h-0">
        <div className="h-full grid gap-5" style={{ gridTemplateColumns: '1fr 320px' }}>

          {/* Left: viz */}
          <div className="min-w-0 min-h-0">
            <BubbleViz selected={selected} onSelect={setSelected} extraAccounts={extraAccounts} />
          </div>

          {/* Right: always-present panel — cross-fades between summary and detail */}
          <div className="min-h-0 overflow-y-auto">
            <AnimatePresence mode="wait">
              {selected ? (
                <motion.div
                  key={selected.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  <DetailPanel
                    account={selected}
                    onClose={() => setSelected(null)}
                    onAsk={() => setCmdOpen(true)}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="summary"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  <SummaryCard onAsk={() => setCmdOpen(true)} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* ⌘K command bar */}
      <CommandBar open={cmdOpen} onClose={() => setCmdOpen(false)} selectedAccount={selected} />

      {/* Add data source modal */}
      <AddSourceModal
        open={addSourceOpen}
        onClose={() => setAddSourceOpen(false)}
        onSourceAdded={(acc) => setExtraAccounts((prev) => [...prev, acc])}
      />
    </div>
  );
}
