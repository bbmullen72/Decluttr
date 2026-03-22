'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, CheckCircle2, Circle, Scan, Loader2 } from 'lucide-react';
import { AccountNode } from '@/lib/types';
import { STATUS_CONFIG } from '@/lib/data';
import AccountIcon from './AccountIcon';
import HealthRing from './HealthRing';
import Sparkline from './Sparkline';

interface Props {
  account: AccountNode;
  onClose: () => void;
  onAsk: () => void;
}

export default function DetailPanel({ account, onClose, onAsk }: Props) {
  const cfg = STATUS_CONFIG[account.status];
  const [done, setDone] = useState<Set<number>>(new Set());
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);

  const toggle = (i: number) =>
    setDone((p) => { const n = new Set(p); n.has(i) ? n.delete(i) : n.add(i); return n; });

  const runScan = () => {
    setScanning(true); setScanned(false);
    setTimeout(() => { setScanning(false); setScanned(true); }, 1800);
  };

  return (
    <div
      className="bg-white rounded-2xl border border-slate-100 overflow-hidden"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.06)' }}
    >
      {/* Status accent bar */}
      <div className="h-0.5" style={{ background: `linear-gradient(90deg, ${cfg.color}, ${cfg.color}33)` }} />

      <div className="p-5 space-y-4">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl" style={{ background: `${cfg.color}12`, border: `1px solid ${cfg.color}25` }}>
              <AccountIcon type={account.type} size={20} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-base leading-none">{account.name}</h2>
              <span
                className="inline-block mt-1.5 text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
                style={{ background: `${cfg.color}15`, color: cfg.color, border: `1px solid ${cfg.color}30` }}
              >
                {account.status}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-50 text-slate-300 hover:text-slate-500 transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        {/* Health ring + sparkline */}
        <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
          <HealthRing score={account.healthScore} size={80} strokeWidth={7} color={cfg.color} />
          <div className="flex-1 min-w-0">
            <p className="text-[9px] text-slate-400 font-medium uppercase tracking-widest mb-1.5">7-day health trend</p>
            <Sparkline data={account.sparklineData} width={148} height={36} color={cfg.color} />
            <p className="text-[10px] text-slate-400 mt-1 font-mono">
              {account.storageUsed} / {account.storageTotal} · +{account.growthRate}%/mo
            </p>
          </div>
        </div>

        {/* 3 stats */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Dark data', value: `${account.darkDataRatio}%` },
            { label: 'Capacity', value: `${account.storagePercent.toFixed(0)}%` },
            { label: 'Redundancy', value: `${account.redundancy}%` },
          ].map((s) => (
            <div key={s.label} className="bg-slate-50 rounded-xl p-2.5 text-center border border-slate-100">
              <p className="text-[9px] text-slate-400 uppercase tracking-wide font-medium">{s.label}</p>
              <p className="text-sm font-bold mt-0.5" style={{ color: cfg.color }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* AI diagnostic */}
        <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100">
          <div className="flex items-center gap-1.5 mb-1.5">
            <Sparkles size={10} className="text-indigo-500" />
            <span className="text-[9px] font-bold uppercase tracking-widest text-indigo-500">AI Insight</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{account.diagnostic}</p>
        </div>

        {/* Actions */}
        <div>
          <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest mb-2">Recommended actions</p>
          <div className="space-y-1.5">
            {account.recommendations.map((rec, i) => (
              <button
                key={i}
                onClick={() => toggle(i)}
                className="w-full flex items-start gap-2.5 text-left p-2.5 rounded-xl transition-all"
                style={{
                  background: done.has(i) ? '#f0fdf4' : '#f8fafc',
                  border: `1px solid ${done.has(i) ? '#bbf7d0' : '#e8edf3'}`,
                }}
              >
                {done.has(i)
                  ? <CheckCircle2 size={13} className="text-emerald-500 shrink-0 mt-0.5" />
                  : <Circle size={13} className="text-slate-300 shrink-0 mt-0.5" />
                }
                <span className={`text-xs leading-relaxed ${done.has(i) ? 'line-through text-slate-400' : 'text-slate-600'}`}>
                  {rec}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={runScan}
            disabled={scanning}
            className="py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all border"
            style={{
              background: scanned ? '#f0fdf4' : '#f8fafc',
              borderColor: scanned ? '#86efac' : '#e2e8f0',
              color: scanned ? '#16a34a' : scanning ? '#94a3b8' : '#475569',
            }}
          >
            {scanning
              ? <><motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}><Scan size={12} /></motion.div>Scanning</>
              : scanned ? <><CheckCircle2 size={12} />Done</>
              : <><Scan size={12} />Deep scan</>
            }
          </button>
          <button
            onClick={onAsk}
            className="py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
          >
            <Sparkles size={12} />Ask AI
          </button>
        </div>
      </div>
    </div>
  );
}
