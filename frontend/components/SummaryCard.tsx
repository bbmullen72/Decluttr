'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { accounts, globalStats, STATUS_CONFIG } from '@/lib/data';

interface Props {
  onAsk: () => void;
}

export default function SummaryCard({ onAsk }: Props) {
  return (
    <div className="space-y-3">

      {/* Global score */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5"
        style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.04)' }}>
        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-3">Grid Overview</p>
        <div className="flex items-end justify-between mb-4">
          <div>
            <p className="text-5xl font-bold text-slate-900 tabular-nums leading-none">{globalStats.globalHealthScore}</p>
            <p className="text-xs text-slate-400 mt-1">overall health score</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-red-500">127 GB</p>
            <p className="text-xs text-slate-400">dark data</p>
          </div>
        </div>

        {/* Score bar */}
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-1">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-red-400 via-amber-400 to-emerald-400"
            initial={{ width: 0 }}
            animate={{ width: `${globalStats.globalHealthScore}%` }}
            transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
          />
        </div>
        <p className="text-[9px] text-slate-400">{globalStats.globalHealthScore}/100 · growing +{globalStats.avgGrowthRate}%/mo</p>
      </div>

      {/* Account status list */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4"
        style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.04)' }}>
        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-3">Nodes</p>
        <div className="space-y-2">
          {accounts.map((acc, i) => {
            const cfg = STATUS_CONFIG[acc.status];
            return (
              <motion.div
                key={acc.id}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.06 }}
                className="flex items-center gap-3"
              >
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: cfg.color }} />
                <span className="text-sm text-slate-700 flex-1 font-medium">{acc.name}</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: cfg.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${acc.healthScore}%` }}
                      transition={{ delay: 0.4 + i * 0.08, duration: 0.7 }}
                    />
                  </div>
                  <span className="text-[10px] font-mono font-semibold tabular-nums w-6 text-right" style={{ color: cfg.color }}>
                    {Math.round(acc.healthScore)}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* AI quick access */}
      <div className="bg-indigo-50 rounded-2xl border border-indigo-100 p-4"
        style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
        <div className="flex items-center gap-2 mb-2.5">
          <Sparkles size={12} className="text-indigo-500" />
          <p className="text-[10px] font-semibold text-indigo-600 uppercase tracking-widest">AI Agent</p>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed mb-3">
          Ask anything about your data — cleanup plans, savings opportunities, or cross-platform redundancy.
        </p>
        <button
          onClick={onAsk}
          className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-1.5"
        >
          <Sparkles size={11} />
          Open AI Agent  ⌘K
        </button>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: 'Recoverable', value: '~41 GB', color: '#10b981' },
          { label: 'Annual cost', value: '$47/yr', color: '#f59e0b' },
          { label: 'At risk', value: '3 / 5', color: '#ef4444' },
          { label: 'Redundancy', value: '+67%', color: '#8b5cf6' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-3 border border-slate-100 text-center"
            style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}>
            <p className="text-[9px] text-slate-400 uppercase tracking-wide font-medium">{s.label}</p>
            <p className="text-sm font-bold mt-0.5" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
