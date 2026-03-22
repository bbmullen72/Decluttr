'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { accounts, STATUS_CONFIG } from '@/lib/data';
import AccountIcon from './AccountIcon';
import { AccountNode } from '@/lib/types';

// Logical canvas dimensions
const W = 680;
const H = 440;
const HUB = { cx: 340, cy: 215 };

// Default positions in logical px
const DEFAULT_POS: Record<string, { cx: number; cy: number }> = {
  gmail:   { cx: 155, cy: 100 },
  icloud:  { cx: 525, cy: 100 },
  drive:   { cx: 565, cy: 305 },
  slack:   { cx: 340, cy: 365 },
  dropbox: { cx: 115, cy: 305 },
};

// Bubble radius in logical px — will scale with container
function getRadius(storagePercent: number) {
  return 32 + (storagePercent / 100) * 14; // 32–46 logical px
}

// Generate positions for dynamically-added accounts around the hub
function getDynamicPos(index: number, total: number): { cx: number; cy: number } {
  const baseAngle = -Math.PI / 3;
  const spacing = (2 * Math.PI) / Math.max(total + 5, 8);
  const angle = baseAngle + (index + 5) * spacing;
  const radius = 160 + (index % 2) * 30;
  return {
    cx: Math.round(HUB.cx + Math.cos(angle) * radius),
    cy: Math.round(HUB.cy + Math.sin(angle) * radius),
  };
}

interface Props {
  selected: AccountNode | null;
  onSelect: (a: AccountNode | null) => void;
  extraAccounts?: AccountNode[];
}

export default function BubbleViz({ selected, onSelect, extraAccounts = [] }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [positions, setPositions] = useState<Record<string, { cx: number; cy: number }>>({ ...DEFAULT_POS });
  const [dragging, setDragging] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const allAccounts = [...accounts, ...extraAccounts];

  // Ensure new extra accounts get positions
  useEffect(() => {
    setPositions((prev) => {
      const next = { ...prev };
      let changed = false;
      extraAccounts.forEach((acc, i) => {
        if (!next[acc.id]) {
          next[acc.id] = getDynamicPos(i, extraAccounts.length);
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [extraAccounts]);

  // Convert a pointer event to logical coordinates
  const pointerToLogical = useCallback((e: React.PointerEvent | PointerEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const cx = ((e.clientX - rect.left) / rect.width) * W;
    const cy = ((e.clientY - rect.top) / rect.height) * H;
    return { cx, cy };
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent, accId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(accId);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging) return;
    const logical = pointerToLogical(e);
    if (!logical) return;
    // Clamp within bounds with some padding
    const cx = Math.max(30, Math.min(W - 30, logical.cx));
    const cy = Math.max(30, Math.min(H - 30, logical.cy));
    setPositions((prev) => ({ ...prev, [dragging]: { cx, cy } }));
  }, [dragging, pointerToLogical]);

  const handlePointerUp = useCallback(() => {
    setDragging(null);
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full"
      style={{ minHeight: 360, touchAction: 'none' }}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >

      {/* Background panel */}
      <div
        className="absolute inset-0 rounded-3xl border border-slate-100"
        style={{
          background: '#fafbff',
          backgroundImage: 'radial-gradient(#dde3f5 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.04)',
        }}
      />

      {/* SVG layer — connection lines */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        style={{ overflow: 'visible' }}
      >
        {allAccounts.map((acc) => {
          const pos = positions[acc.id];
          if (!pos) return null;
          const cfg = STATUS_CONFIG[acc.status];
          const active = selected?.id === acc.id || hovered === acc.id;
          return (
            <g key={acc.id}>
              <line
                x1={HUB.cx} y1={HUB.cy} x2={pos.cx} y2={pos.cy}
                stroke={cfg.color} strokeWidth={active ? 1.5 : 1}
                strokeOpacity={active ? 0.4 : 0.1}
              />
              <line
                x1={HUB.cx} y1={HUB.cy} x2={pos.cx} y2={pos.cy}
                stroke={cfg.color} strokeWidth="1.5"
                strokeOpacity={active ? 0.75 : 0.28}
                strokeDasharray="5 8"
                className={acc.status === 'critical' ? 'animate-dash-fast' : 'animate-dash'}
              />
            </g>
          );
        })}
      </svg>

      {/* Bubbles — absolutely positioned using % of logical space */}
      {allAccounts.map((acc, i) => {
        const pos = positions[acc.id];
        if (!pos) return null;
        const r = getRadius(acc.storagePercent);
        const cfg = STATUS_CONFIG[acc.status];
        const isSelected = selected?.id === acc.id;
        const isHovered = hovered === acc.id;
        const isDragging = dragging === acc.id;

        // Convert logical → percentage
        const lx = (pos.cx / W) * 100;
        const ly = (pos.cy / H) * 100;

        // Bubble diameter in viewport %
        const diam = (r * 2 / W) * 100;

        return (
          <div
            key={acc.id}
            className="absolute flex flex-col items-center"
            style={{
              left: `${lx}%`,
              top: `${ly}%`,
              transform: 'translate(-50%, -50%)',
              zIndex: isDragging ? 30 : isSelected ? 20 : 10,
              cursor: isDragging ? 'grabbing' : 'grab',
            }}
            onPointerDown={(e) => handlePointerDown(e, acc.id)}
          >
            {/* Bubble */}
            <motion.button
              className="rounded-full flex flex-col items-center justify-center relative focus:outline-none"
              animate={isDragging ? undefined : { y: [0, -(4 + i * 0.8), 0] }}
              transition={isDragging ? undefined : { duration: 3 + i * 0.55, repeat: Infinity, ease: 'easeInOut', delay: i * 0.45 }}
              style={{
                width: `${diam}vw`,
                height: `${diam}vw`,
                minWidth: r * 1.6,
                minHeight: r * 1.6,
                maxWidth: r * 2.4,
                maxHeight: r * 2.4,
                background: isSelected
                  ? `radial-gradient(circle at 38% 38%, white 10%, ${cfg.color}20 100%)`
                  : 'radial-gradient(circle at 38% 38%, white 10%, #f0f4ff 100%)',
                border: `${isSelected ? '2px' : '1.5px'} solid`,
                borderColor: isSelected ? cfg.color : `${cfg.color}60`,
                boxShadow: isDragging
                  ? `0 0 0 4px ${cfg.color}25, 0 12px 32px ${cfg.color}30`
                  : isSelected
                  ? `0 0 0 5px ${cfg.color}18, 0 8px 28px ${cfg.color}28`
                  : isHovered
                  ? `0 6px 20px ${cfg.color}22, 0 0 0 3px ${cfg.color}12`
                  : `0 4px 14px ${cfg.color}18`,
                transition: isDragging ? 'box-shadow 0.15s ease' : undefined,
                pointerEvents: isDragging ? 'none' : 'auto',
              }}
              whileHover={isDragging ? undefined : { scale: 1.07 }}
              whileTap={isDragging ? undefined : { scale: 0.93 }}
              onClick={() => { if (!isDragging) onSelect(isSelected ? null : acc); }}
              onMouseEnter={() => setHovered(acc.id)}
              onMouseLeave={() => setHovered(null)}
            >
              <div style={{ pointerEvents: 'none' }}>
                <AccountIcon type={acc.type} size={20} />
              </div>
              <span
                className="font-bold tabular-nums leading-none mt-0.5 text-[11px]"
                style={{ color: cfg.color }}
              >
                {acc.darkDataRatio}%
              </span>

              {/* Critical pulse ring */}
              {acc.status === 'critical' && (
                <motion.span
                  className="absolute inset-0 rounded-full pointer-events-none"
                  style={{ border: `1.5px solid ${cfg.color}`, borderRadius: '50%' }}
                  animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                />
              )}
            </motion.button>

            {/* Label */}
            <p
              className="mt-1.5 text-[10px] font-semibold whitespace-nowrap pointer-events-none"
              style={{ color: isSelected ? cfg.color : '#64748b' }}
            >
              {acc.name}
            </p>
          </div>
        );
      })}

      {/* Hub */}
      <motion.div
        className="absolute flex items-center justify-center rounded-full z-10 pointer-events-none"
        style={{
          left: `${(HUB.cx / W) * 100}%`,
          top: `${(HUB.cy / H) * 100}%`,
          transform: 'translate(-50%, -50%)',
          width: 52,
          height: 52,
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          boxShadow: '0 4px 18px rgba(99,102,241,0.32)',
        }}
        animate={{ boxShadow: ['0 4px 18px rgba(99,102,241,0.32)', '0 4px 26px rgba(99,102,241,0.48)', '0 4px 18px rgba(99,102,241,0.32)'] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        <span className="text-white text-[11px] font-bold tracking-wide select-none">DC</span>
      </motion.div>

      {/* Hint */}
      {!selected && (
        <motion.p
          className="absolute bottom-4 left-0 right-0 text-center text-[10px] text-slate-400 pointer-events-none"
          animate={{ opacity: [0.4, 0.65, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        >
          drag nodes to reposition · click to inspect
        </motion.p>
      )}
    </div>
  );
}
