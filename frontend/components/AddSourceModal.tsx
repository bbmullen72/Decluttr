'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Key, Loader2, CheckCircle2, Shield, ChevronRight } from 'lucide-react';
import { AccountNode } from '@/lib/types';

const DATA_SOURCES = [
  { id: 'github', name: 'GitHub', icon: '🐙', description: 'Repos, issues, gists & wikis', color: '#24292e' },
  { id: 'notion', name: 'Notion', icon: '📝', description: 'Workspaces, pages & databases', color: '#000000' },
  { id: 'outlook', name: 'Outlook', icon: '📧', description: 'Emails, calendar & attachments', color: '#0078d4' },
  { id: 'onedrive', name: 'OneDrive', icon: '☁️', description: 'Files, photos & shared docs', color: '#0078d4' },
  { id: 'aws-s3', name: 'AWS S3', icon: '🪣', description: 'Buckets, objects & storage classes', color: '#ff9900' },
  { id: 'gcs', name: 'Google Cloud Storage', icon: '🗄️', description: 'Buckets & blob storage', color: '#4285f4' },
  { id: 'figma', name: 'Figma', icon: '🎨', description: 'Design files & component libraries', color: '#a259ff' },
  { id: 'confluence', name: 'Confluence', icon: '📖', description: 'Spaces, pages & attachments', color: '#1868db' },
  { id: 'jira', name: 'Jira', icon: '🎯', description: 'Projects, issues & attachments', color: '#0052cc' },
  { id: 'box', name: 'Box', icon: '📦', description: 'Files, folders & shared links', color: '#0061d5' },
];

// Pre-built diagnostics per source type
const SOURCE_DIAGNOSTICS: Record<string, { breakdown: { label: string; value: number; unit: string }[]; recommendations: string[]; diagnosticTemplate: string }> = {
  github: {
    breakdown: [
      { label: 'Stale branches', value: 47, unit: 'branches' },
      { label: 'Archived repos with assets', value: 12, unit: 'repos' },
      { label: 'Draft releases', value: 8, unit: 'releases' },
      { label: 'Orphaned gists', value: 34, unit: 'gists' },
    ],
    recommendations: ['Delete 47 stale branches older than 6 months', 'Clean up assets from 12 archived repos — saves ~3.2 GB', 'Remove 34 orphaned gists no longer referenced'],
    diagnosticTemplate: 'GitHub storage has {ratio}% dark data. 47 stale branches and 12 archived repos with large assets are primary contributors.',
  },
  notion: {
    breakdown: [
      { label: 'Untouched pages (>90 days)', value: 234, unit: 'pages' },
      { label: 'Duplicate databases', value: 5, unit: 'databases' },
      { label: 'Orphaned blocks', value: 1823, unit: 'blocks' },
      { label: 'Unused templates', value: 18, unit: 'templates' },
    ],
    recommendations: ['Archive 234 pages untouched for 90+ days', 'Merge 5 duplicate databases', 'Remove 18 unused workspace templates'],
    diagnosticTemplate: '{ratio}% of Notion workspace is dark data. 234 pages haven\'t been touched in 90+ days and 5 duplicate databases found.',
  },
  outlook: {
    breakdown: [
      { label: 'Unread emails', value: 3421, unit: 'emails' },
      { label: 'Newsletter subscriptions', value: 63, unit: 'subs' },
      { label: 'Attachments >5MB', value: 189, unit: 'files' },
      { label: 'Calendar events (past)', value: 847, unit: 'events' },
    ],
    recommendations: ['Bulk unsubscribe from 63 newsletter senders', 'Delete 189 large attachments — saves ~4.1 GB', 'Purge 847 past calendar events with attachments'],
    diagnosticTemplate: 'Outlook has {ratio}% dark data. 3,421 unread emails and 63 newsletter subscriptions are the main drivers.',
  },
  onedrive: {
    breakdown: [
      { label: 'Files unaccessed >90 days', value: 876, unit: 'files' },
      { label: 'Duplicate documents', value: 134, unit: 'files' },
      { label: 'Old version history', value: 3.4, unit: 'GB' },
      { label: 'Shared links (expired)', value: 56, unit: 'links' },
    ],
    recommendations: ['Archive 876 unaccessed files to cold storage', 'Remove 134 duplicate documents — saves ~1.8 GB', 'Clean up 3.4 GB of old version history'],
    diagnosticTemplate: 'OneDrive has {ratio}% dark data. 876 files unaccessed for 90+ days and 134 duplicates detected.',
  },
  'aws-s3': {
    breakdown: [
      { label: 'Incomplete multipart uploads', value: 23, unit: 'uploads' },
      { label: 'Non-current object versions', value: 4521, unit: 'objects' },
      { label: 'Empty buckets', value: 7, unit: 'buckets' },
      { label: 'Unattached snapshots', value: 12, unit: 'snapshots' },
    ],
    recommendations: ['Abort 23 incomplete multipart uploads', 'Set lifecycle rules for 4,521 non-current versions', 'Delete 7 empty buckets and 12 unattached snapshots'],
    diagnosticTemplate: 'S3 has {ratio}% dark data. 4,521 non-current object versions and 23 incomplete multipart uploads consuming storage.',
  },
  gcs: {
    breakdown: [
      { label: 'Cold objects (no access 180d)', value: 2341, unit: 'objects' },
      { label: 'Duplicate blobs', value: 567, unit: 'blobs' },
      { label: 'Orphaned temp files', value: 89, unit: 'files' },
      { label: 'Nearline candidates', value: 1.2, unit: 'TB' },
    ],
    recommendations: ['Move 2,341 cold objects to Archive class', 'Deduplicate 567 identical blobs — saves ~2.3 GB', 'Delete 89 orphaned temp files'],
    diagnosticTemplate: 'GCS has {ratio}% dark data. 2,341 objects haven\'t been accessed in 180+ days. Consider Nearline/Archive tiers.',
  },
  figma: {
    breakdown: [
      { label: 'Unused components', value: 156, unit: 'components' },
      { label: 'Archived projects', value: 8, unit: 'projects' },
      { label: 'Draft files (>60 days)', value: 43, unit: 'files' },
      { label: 'Detached instances', value: 234, unit: 'instances' },
    ],
    recommendations: ['Review 156 unused components for deletion', 'Clean assets from 8 archived projects', 'Close or delete 43 stale draft files'],
    diagnosticTemplate: 'Figma workspace has {ratio}% dark data. 156 unused components and 43 stale drafts are cluttering the library.',
  },
  confluence: {
    breakdown: [
      { label: 'Pages not viewed (180d)', value: 432, unit: 'pages' },
      { label: 'Orphaned attachments', value: 89, unit: 'files' },
      { label: 'Archived spaces', value: 6, unit: 'spaces' },
      { label: 'Draft pages', value: 24, unit: 'drafts' },
    ],
    recommendations: ['Archive 432 pages unviewed for 6+ months', 'Remove 89 orphaned attachments — saves ~1.4 GB', 'Clean up 6 archived spaces'],
    diagnosticTemplate: 'Confluence has {ratio}% dark data. 432 pages haven\'t been viewed in 180+ days across 6 archived spaces.',
  },
  jira: {
    breakdown: [
      { label: 'Closed issues with attachments', value: 1234, unit: 'issues' },
      { label: 'Orphaned project configs', value: 15, unit: 'configs' },
      { label: 'Old sprint data', value: 2.1, unit: 'GB' },
      { label: 'Unused custom fields', value: 38, unit: 'fields' },
    ],
    recommendations: ['Clean attachments from 1,234 closed issues', 'Remove 15 orphaned project configurations', 'Archive 2.1 GB of old sprint data'],
    diagnosticTemplate: 'Jira has {ratio}% dark data. 1,234 closed issues still holding attachments and 15 orphaned project configs.',
  },
  box: {
    breakdown: [
      { label: 'Files unaccessed (90d)', value: 654, unit: 'files' },
      { label: 'Expired shared links', value: 123, unit: 'links' },
      { label: 'Trash items', value: 89, unit: 'items' },
      { label: 'Duplicate uploads', value: 67, unit: 'files' },
    ],
    recommendations: ['Archive 654 unaccessed files', 'Clean up 123 expired shared links', 'Empty trash — 89 items consuming ~0.8 GB'],
    diagnosticTemplate: 'Box has {ratio}% dark data. 654 files unaccessed for 90+ days and 67 duplicate uploads detected.',
  },
};

type Step = 'pick' | 'auth' | 'analyzing' | 'done';

interface AnalysisStep {
  label: string;
  done: boolean;
  active: boolean;
}

interface FakeResults {
  storageUsed: string;
  storageTotal: string;
  storagePercent: number;
  darkDataRatio: number;
  healthScore: number;
  filesScanned: number;
  duplicates: number;
  growthRate: number;
  redundancy: number;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSourceAdded: (account: AccountNode) => void;
}

export default function AddSourceModal({ open, onClose, onSourceAdded }: Props) {
  const [step, setStep] = useState<Step>('pick');
  const [selectedSource, setSelectedSource] = useState<typeof DATA_SOURCES[0] | null>(null);
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [analysisSteps, setAnalysisSteps] = useState<AnalysisStep[]>([]);
  // Stabilize random results so they don't change on re-render
  const resultsRef = useRef<FakeResults | null>(null);

  const reset = () => {
    setStep('pick');
    setSelectedSource(null);
    setApiKey('');
    setShowKey(false);
    setAnalysisSteps([]);
    resultsRef.current = null;
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handlePickSource = (source: typeof DATA_SOURCES[0]) => {
    setSelectedSource(source);
    setStep('auth');
  };

  const generateResults = (): FakeResults => {
    const storageUsed = parseFloat((Math.random() * 20 + 2).toFixed(1));
    const storageTotal = parseFloat((Math.random() * 30 + storageUsed + 5).toFixed(0));
    return {
      storageUsed: `${storageUsed} GB`,
      storageTotal: `${storageTotal} GB`,
      storagePercent: parseFloat(((storageUsed / storageTotal) * 100).toFixed(1)),
      darkDataRatio: Math.floor(Math.random() * 40 + 25),
      healthScore: Math.floor(Math.random() * 40 + 30),
      filesScanned: Math.floor(Math.random() * 5000 + 1000),
      duplicates: Math.floor(Math.random() * 500 + 50),
      growthRate: parseFloat((Math.random() * 10 + 1).toFixed(1)),
      redundancy: Math.floor(Math.random() * 40 + 10),
    };
  };

  const handleAuthenticate = () => {
    if (!apiKey.trim()) return;
    resultsRef.current = generateResults();
    setStep('analyzing');
    runFakeAnalysis();
  };

  const runFakeAnalysis = () => {
    const steps = [
      'Validating API credentials...',
      'Connecting to data source...',
      'Enumerating storage structure...',
      'Scanning file metadata...',
      'Detecting duplicate content...',
      'Calculating dark data ratio...',
      'Generating health score...',
      'Building recommendations...',
    ];

    setAnalysisSteps(steps.map((label) => ({ label, done: false, active: false })));

    steps.forEach((_, i) => {
      setTimeout(() => {
        setAnalysisSteps((prev) =>
          prev.map((s, j) => ({ ...s, active: j === i, done: j < i }))
        );
      }, i * 600 + 200);

      setTimeout(() => {
        setAnalysisSteps((prev) =>
          prev.map((s, j) => ({ ...s, done: j <= i, active: j === i + 1 }))
        );
      }, (i + 1) * 600 + 100);
    });

    setTimeout(() => {
      setStep('done');
    }, steps.length * 600 + 600);
  };

  const handleDone = () => {
    if (!selectedSource || !resultsRef.current) return;
    const r = resultsRef.current;
    const diag = SOURCE_DIAGNOSTICS[selectedSource.id];
    const fallbackDiag = {
      breakdown: [
        { label: 'Unaccessed files', value: r.filesScanned, unit: 'files' },
        { label: 'Duplicates', value: r.duplicates, unit: 'files' },
      ],
      recommendations: [`Remove ${r.duplicates} duplicate files`, `Archive unaccessed files older than 90 days`],
      diagnosticTemplate: '{ratio}% of storage is dark data with {dupes} duplicates detected.',
    };
    const info = diag || fallbackDiag;

    const status = r.healthScore >= 70 ? 'healthy' as const : r.healthScore >= 50 ? 'warning' as const : 'critical' as const;

    // Generate a sparkline that trends toward the health score
    const spark: number[] = [];
    for (let i = 0; i < 7; i++) {
      spark.push(Math.max(5, Math.min(95, r.healthScore + Math.floor(Math.random() * 16 - 8))));
    }

    const account: AccountNode = {
      id: selectedSource.id,
      name: selectedSource.name,
      type: selectedSource.id,
      nodeId: `NODE-${String(Date.now()).slice(-3)}`,
      status,
      healthScore: r.healthScore,
      darkDataRatio: r.darkDataRatio,
      storageUsed: r.storageUsed,
      storageTotal: r.storageTotal,
      storagePercent: r.storagePercent,
      growthRate: r.growthRate,
      redundancy: r.redundancy,
      lastScan: 'just now',
      sparklineData: spark,
      diagnostic: info.diagnosticTemplate.replace('{ratio}', String(r.darkDataRatio)).replace('{dupes}', String(r.duplicates)),
      breakdown: info.breakdown,
      recommendations: info.recommendations,
    };

    onSourceAdded(account);
    reset();
    onClose();
  };

  const fakeResults = resultsRef.current;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          <motion.div
            className="fixed z-50 left-1/2 w-full max-w-[520px]"
            style={{ top: '12%', transform: 'translateX(-50%)' }}
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            <div
              className="bg-white rounded-2xl overflow-hidden"
              style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.16), 0 2px 8px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0' }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                    <Plus size={13} className="text-white" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-slate-900 text-sm">
                      {step === 'pick' && 'Add Data Source'}
                      {step === 'auth' && `Connect ${selectedSource?.name}`}
                      {step === 'analyzing' && `Analyzing ${selectedSource?.name}`}
                      {step === 'done' && 'Analysis Complete'}
                    </h2>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {step === 'pick' && 'Connect a new cloud service to scan for dark data'}
                      {step === 'auth' && 'Enter your API key to authenticate'}
                      {step === 'analyzing' && 'Scanning your data — this may take a moment'}
                      {step === 'done' && `${selectedSource?.name} has been analyzed successfully`}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="p-1.5 rounded-lg hover:bg-slate-50 text-slate-300 hover:text-slate-500 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Content */}
              <AnimatePresence mode="wait">
                {/* Step 1: Pick a source */}
                {step === 'pick' && (
                  <motion.div
                    key="pick"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.15 }}
                    className="p-3 max-h-[380px] overflow-y-auto"
                  >
                    <div className="space-y-0.5">
                      {DATA_SOURCES.map((source) => (
                        <button
                          key={source.id}
                          onClick={() => handlePickSource(source)}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-slate-50 transition-colors group"
                        >
                          <span className="text-xl leading-none">{source.icon}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-800 group-hover:text-slate-900">{source.name}</p>
                            <p className="text-[10px] text-slate-400">{source.description}</p>
                          </div>
                          <ChevronRight size={13} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Step 2: Auth */}
                {step === 'auth' && selectedSource && (
                  <motion.div
                    key="auth"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.15 }}
                    className="p-5 space-y-4"
                  >
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-2xl">{selectedSource.icon}</span>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{selectedSource.name}</p>
                        <p className="text-[10px] text-slate-400">{selectedSource.description}</p>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-1.5 block">
                        API Key
                      </label>
                      <div className="relative">
                        <Key size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type={showKey ? 'text' : 'password'}
                          value={apiKey}
                          onChange={(e) => setApiKey(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAuthenticate()}
                          placeholder={`Enter your ${selectedSource.name} API key`}
                          className="w-full pl-9 pr-16 py-2.5 text-sm rounded-xl border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 transition-all"
                        />
                        <button
                          onClick={() => setShowKey(!showKey)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-slate-600 font-medium"
                        >
                          {showKey ? 'Hide' : 'Show'}
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
                        <Shield size={9} />
                        Your key is encrypted and stored securely
                      </p>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => { setStep('pick'); setApiKey(''); }}
                        className="flex-1 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                      >
                        Back
                      </button>
                      <button
                        onClick={handleAuthenticate}
                        disabled={!apiKey.trim()}
                        className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                      >
                        <Key size={11} />
                        Connect & Scan
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Step 3: Analyzing */}
                {step === 'analyzing' && (
                  <motion.div
                    key="analyzing"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.15 }}
                    className="p-5 space-y-3"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                      >
                        <Loader2 size={18} className="text-indigo-500" />
                      </motion.div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">Scanning {selectedSource?.name}...</p>
                        <p className="text-[10px] text-slate-400">
                          {analysisSteps.filter((s) => s.done).length} / {analysisSteps.length} steps complete
                        </p>
                      </div>
                    </div>

                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                        animate={{ width: `${(analysisSteps.filter((s) => s.done).length / analysisSteps.length) * 100}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>

                    <div className="space-y-1 pt-1">
                      {analysisSteps.map((s, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="flex items-center gap-2.5 py-1.5 px-2 rounded-lg"
                          style={{ background: s.active ? '#eef2ff' : s.done ? '#f0fdf4' : 'transparent' }}
                        >
                          {s.done ? (
                            <CheckCircle2 size={12} className="text-emerald-500 shrink-0" />
                          ) : s.active ? (
                            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                              <Loader2 size={12} className="text-indigo-500 shrink-0" />
                            </motion.div>
                          ) : (
                            <div className="w-3 h-3 rounded-full border border-slate-200 shrink-0" />
                          )}
                          <span className={`text-xs ${s.active ? 'text-indigo-600 font-medium' : s.done ? 'text-slate-500' : 'text-slate-400'}`}>
                            {s.label}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Step 4: Done */}
                {step === 'done' && fakeResults && (
                  <motion.div
                    key="done"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className="p-5 space-y-4"
                  >
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                      <CheckCircle2 size={18} className="text-emerald-500" />
                      <div>
                        <p className="text-sm font-semibold text-emerald-800">{selectedSource?.name} connected</p>
                        <p className="text-[10px] text-emerald-600">{fakeResults.filesScanned.toLocaleString()} files scanned successfully</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: 'Dark data', value: `${fakeResults.darkDataRatio}%`, color: fakeResults.darkDataRatio > 50 ? '#ef4444' : '#f59e0b' },
                        { label: 'Storage', value: fakeResults.storageUsed, color: '#6366f1' },
                        { label: 'Health', value: `${fakeResults.healthScore}/100`, color: fakeResults.healthScore > 60 ? '#10b981' : '#ef4444' },
                      ].map((s) => (
                        <div key={s.label} className="bg-slate-50 rounded-xl p-2.5 text-center border border-slate-100">
                          <p className="text-[9px] text-slate-400 uppercase tracking-wide font-medium">{s.label}</p>
                          <p className="text-sm font-bold mt-0.5" style={{ color: s.color }}>{s.value}</p>
                        </div>
                      ))}
                    </div>

                    <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100">
                      <p className="text-[9px] font-bold uppercase tracking-widest text-indigo-500 mb-1.5">Key Findings</p>
                      <div className="text-xs text-slate-600 leading-relaxed space-y-1">
                        <p>{fakeResults.duplicates} duplicate files detected across {selectedSource?.name}</p>
                        <p>{fakeResults.darkDataRatio}% of stored data has not been accessed in 90+ days</p>
                        <p>Estimated {(parseFloat(fakeResults.storageUsed) * fakeResults.darkDataRatio / 100).toFixed(1)} GB recoverable storage</p>
                      </div>
                    </div>

                    <button
                      onClick={handleDone}
                      className="w-full py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                    >
                      Add to Dashboard
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
