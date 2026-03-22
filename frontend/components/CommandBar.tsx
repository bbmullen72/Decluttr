'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Loader2, ArrowRight, Sparkles } from 'lucide-react';
import { AccountNode } from '@/lib/types';

const SUGGESTIONS = [
  { icon: '🔴', label: "What's my most urgent issue?" },
  { icon: '💾', label: 'How much storage can I recover?' },
  { icon: '🗺️', label: 'Give me a 30-day cleanup plan' },
  { icon: '🔁', label: 'Find cross-platform duplicates' },
  { icon: '📈', label: 'Why is my data growing so fast?' },
  { icon: '💡', label: 'What is dark data?' },
];

const RESPONSES: { match: RegExp; reply: string }[] = [
  {
    match: /urgent|biggest|worst|critical|most/i,
    reply: `Your **iCloud** is the most urgent — it's at **98.2% capacity** with 74% dark data. At current growth rates it will be completely full within 2 weeks. The fastest single fix: removing 8,432 duplicate photos saves **~12 GB instantly** with no data loss.`,
  },
  {
    match: /recover|storage|free|save|space/i,
    reply: `You can recover **~41 GB** without losing anything meaningful:\n\n🔴 **iCloud** — 26 GB (duplicate photos + deleted app backups)\n🔴 **Gmail** — 8.2 GB (large attachments never reopened)\n🟡 **Drive** — 4.3 GB (cold files + version history)\n🟡 **Slack** — 2.1 GB (archived channel exports)\n🟢 **Dropbox** — 0.8 GB (sync conflicts)\n\nTotal recoverable at **zero cost**: 41.4 GB`,
  },
  {
    match: /plan|cleanup|clean|roadmap|steps|30/i,
    reply: `**30-Day Dark Data Elimination Plan**\n\n📅 **Week 1 — Stop the bleeding (iCloud + Gmail)**\n→ Delete 8,432 iCloud duplicate photos (12 GB)\n→ Remove deleted-app backups from iCloud (14 GB)\n→ Unsubscribe from 47 Gmail newsletter threads\n\n📅 **Week 2 — Archive cold data (Drive + Slack)**\n→ Move 1,243 unaccessed Drive files offline\n→ Export + delete 4 archived Slack channels\n\n📅 **Week 3 — Eliminate redundancy**\n→ Remove 342 Slack files duplicated in Drive/Dropbox\n→ Collapse 3 duplicate Drive folder structures\n\n📅 **Week 4 — Prevent recurrence**\n→ Set monthly dark data alerts\n→ Enable auto-archive rules`,
  },
  {
    match: /duplicate|redundan|cross|overlap|same/i,
    reply: `I found **3 layers of redundancy** across your accounts:\n\n• **342 files** in Slack already exist in Drive or Dropbox — 2.1 GB wasted\n• **156 email attachments** in Gmail are duplicated in Google Drive\n• **89 shared Drive files** have no active viewers — likely already saved locally\n\nEliminating these would reduce your redundancy score from **67% → ~18%** and save **~2.4 GB** immediately.`,
  },
  {
    match: /grow|growth|rate|trend|fast|month/i,
    reply: `Your data is growing at **+8.2%/month** on average, but the breakdown is alarming:\n\n📱 **iCloud**: +18.4%/mo — iOS saves every edited photo version\n📧 **Gmail**: +12.3%/mo — newsletter threads accumulating unread\n💬 **Slack**: +7.8%/mo — file sharing without cleanup policies\n🗂️ **Drive**: +5.1%/mo — version history bloat\n\nAt these rates, you'll exceed total storage capacity in **~3.2 months** without intervention.`,
  },
  {
    match: /dark data|what is|explain|define/i,
    reply: `**Dark data** is data your organization collects and stores but never uses again — it takes up space, costs money, and poses a privacy risk.\n\nExamples in your accounts:\n• Unread emails from 2021 still sitting in Gmail\n• 8,432 duplicate photos iOS silently created\n• Old device backups for phones you no longer own\n• Files shared in Slack that nobody opened\n\nYour dark data ratio is **63% overall** — meaning only 37% of your stored data is actively useful. The global average is ~55%, so you're worse than average.`,
  },
  {
    match: /icloud|apple/i,
    reply: `**iCloud (NODE-005)** — Critical 🔴\n\n49.1 GB used of 50 GB — **98.2% full**\n\nTop causes:\n• 8,432 duplicate photos (**~12 GB**) — iOS saves original + edited versions\n• 23 deleted apps still have backup data (**14.2 GB**)\n• Old iPhone 12 device backup (**8.4 GB**) — replaced 2 years ago\n• Screenshots folder (**2.3 GB**) — never cleaned\n\nHealth score: **29/100** and declining. Without action, new photos won't sync within 2 weeks.`,
  },
  {
    match: /gmail|email/i,
    reply: `**Gmail (NODE-001)** — Critical 🔴\n\n14.2 GB used of 15 GB — **94.7% full**\n\nTop causes:\n• 2,847 unread emails, many with large attachments\n• 847 newsletter threads from 47 active subscriptions (**2.3 GB**)\n• 234 attachments over 10 MB that were opened once and never again\n• 156 attachments already saved to Google Drive\n\nGrowth rate: **+12.3%/month** — fastest of all your accounts.`,
  },
  {
    match: /hello|hi|hey|help|what can|start/i,
    reply: `Hi! I'm the **Decluttr AI Agent**.\n\nI've scanned all 5 of your cloud accounts and found **127.4 GB of dark data** — unused files, duplicates, and forgotten storage across Gmail, iCloud, Drive, Slack, and Dropbox.\n\n2 accounts are **critically full** (iCloud at 98%, Gmail at 95%). You can recover ~41 GB without losing anything.\n\nTry asking me:\n• "What's my biggest issue?"\n• "How much storage can I recover?"\n• "Give me a cleanup plan"`,
  },
];

function respond(input: string): string {
  const hit = RESPONSES.find((r) => r.match.test(input));
  return hit?.reply ?? `I analyzed your query. Based on current node data: **iCloud** (98.2% full) and **Gmail** (94.7% full) are your top priorities. Would you like a detailed breakdown of either?`;
}

function MD({ text }: { text: string }) {
  return (
    <div className="text-xs text-slate-600 leading-relaxed space-y-0.5">
      {text.split('\n').map((line, i) => {
        const parts: (string | React.ReactNode)[] = [];
        let rest = line;
        let k = 0;
        while (rest.includes('**')) {
          const s = rest.indexOf('**');
          const e = rest.indexOf('**', s + 2);
          if (e === -1) break;
          if (s > 0) parts.push(rest.slice(0, s));
          parts.push(<strong key={k++} className="font-semibold text-slate-800">{rest.slice(s + 2, e)}</strong>);
          rest = rest.slice(e + 2);
        }
        parts.push(rest);
        return <p key={i} className={line === '' ? 'mt-1' : undefined}>{parts}</p>;
      })}
    </div>
  );
}

interface Props {
  open: boolean;
  onClose: () => void;
  selectedAccount?: AccountNode | null;
}

interface Message { role: 'user' | 'ai'; text: string; }

export default function CommandBar({ open, onClose, selectedAccount }: Props) {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [thinking, setThinking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 80);
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking]);

  const send = (text: string) => {
    if (!text.trim() || thinking) return;
    setQuery('');
    setMessages((m) => [...m, { role: 'user', text }]);
    setThinking(true);
    setTimeout(() => {
      setMessages((m) => [...m, { role: 'ai', text: respond(text) }]);
      setThinking(false);
    }, 700 + Math.random() * 500);
  };

  const hasConversation = messages.length > 0;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="fixed z-50 left-1/2 w-full max-w-[560px]"
            style={{ top: '14%', transform: 'translateX(-50%)' }}
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            <div
              className="bg-white rounded-2xl overflow-hidden"
              style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.16), 0 2px 8px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0' }}
            >
              {/* Context pill */}
              {selectedAccount && (
                <div className="px-4 pt-3 pb-0">
                  <span className="text-[10px] bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-0.5 rounded-full font-medium">
                    Context: {selectedAccount.name}
                  </span>
                </div>
              )}

              {/* Input row */}
              <div className="flex items-center gap-3 px-4 py-3.5">
                <Search size={15} className="text-slate-400 shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') send(query);
                    if (e.key === 'Escape') onClose();
                  }}
                  placeholder={selectedAccount ? `Ask about ${selectedAccount.name}...` : 'Ask anything about your data...'}
                  className="flex-1 text-sm text-slate-800 placeholder:text-slate-400 outline-none bg-transparent"
                />
                {query && (
                  <button
                    onClick={() => send(query)}
                    className="p-1.5 bg-indigo-600 rounded-lg text-white hover:bg-indigo-700 transition-colors"
                  >
                    <ArrowRight size={13} />
                  </button>
                )}
                <kbd className="hidden sm:block text-[10px] text-slate-400 border border-slate-200 rounded px-1.5 py-0.5 font-mono bg-slate-50">
                  esc
                </kbd>
              </div>

              {/* Divider */}
              <div className="h-px bg-slate-100" />

              {/* Suggestions or conversation */}
              {!hasConversation ? (
                <div className="p-3">
                  <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider px-1 mb-2">Suggestions</p>
                  <div className="space-y-0.5">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s.label}
                        onClick={() => send(s.label)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-50 transition-colors group"
                      >
                        <span className="text-base leading-none">{s.icon}</span>
                        <span className="text-sm text-slate-600 group-hover:text-slate-800 transition-colors">{s.label}</span>
                        <ArrowRight size={11} className="ml-auto text-slate-300 group-hover:text-slate-500 transition-colors" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 space-y-3 max-h-64 overflow-y-auto">
                  {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'gap-2.5'}`}>
                      {m.role === 'ai' && (
                        <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0 mt-0.5">
                          <Sparkles size={11} className="text-indigo-500" />
                        </div>
                      )}
                      <div
                        className="max-w-[88%] rounded-xl px-3 py-2"
                        style={{
                          background: m.role === 'user' ? '#4f46e5' : '#f8fafc',
                          border: m.role === 'ai' ? '1px solid #f1f5f9' : 'none',
                        }}
                      >
                        {m.role === 'user'
                          ? <p className="text-xs text-white">{m.text}</p>
                          : <MD text={m.text} />
                        }
                      </div>
                    </div>
                  ))}
                  {thinking && (
                    <div className="flex gap-2.5">
                      <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0">
                        <Sparkles size={11} className="text-indigo-500" />
                      </div>
                      <div className="bg-slate-50 rounded-xl px-3 py-2 flex items-center gap-2 border border-slate-100">
                        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                          <Loader2 size={11} className="text-indigo-400" />
                        </motion.div>
                        <span className="text-xs text-slate-400">Analyzing...</span>
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>
              )}

              {hasConversation && (
                <>
                  <div className="h-px bg-slate-100" />
                  <div className="px-4 py-2.5 flex items-center gap-3">
                    <Search size={13} className="text-slate-400 shrink-0" />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') send(query);
                        if (e.key === 'Escape') onClose();
                      }}
                      placeholder="Follow-up question..."
                      className="flex-1 text-sm text-slate-800 placeholder:text-slate-400 outline-none bg-transparent"
                    />
                    {query && (
                      <button onClick={() => send(query)} className="p-1.5 bg-indigo-600 rounded-lg text-white">
                        <ArrowRight size={12} />
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
