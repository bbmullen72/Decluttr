'use client';

import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useTransform, animate, MotionValue } from 'framer-motion';

interface HealthRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  color: string;
  glowColor?: string;
  animated?: boolean;
}

export default function HealthRing({ score, size = 96, strokeWidth = 7, color, animated = true }: HealthRingProps) {
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const motionScore = useMotionValue(0);
  const dashOffset = useTransform(motionScore, [0, 100], [circumference, circumference * (1 - score / 100)]);
  const displayScore = useMotionValue(0);

  useEffect(() => {
    if (animated) {
      animate(motionScore, score, { duration: 1.2, ease: [0.34, 1.4, 0.64, 1] });
      animate(displayScore, score, { duration: 1.0, ease: 'easeOut' });
    } else {
      motionScore.set(score);
      displayScore.set(score);
    }
  }, [score, animated, motionScore, displayScore]);

  const cx = size / 2;
  const cy = size / 2;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute inset-0 -rotate-90">
        {/* Track */}
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#f1f5f9" strokeWidth={strokeWidth} />
        {/* Progress */}
        <motion.circle
          cx={cx} cy={cy} r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          style={{ strokeDashoffset: dashOffset }}
        />
      </svg>
      <div className="relative flex flex-col items-center z-10">
        <ScoreLabel motionValue={displayScore} color={color} size={size} />
        <span className="text-[9px] tracking-widest uppercase text-slate-400 font-medium" style={{ fontSize: size * 0.09 }}>
          health
        </span>
      </div>
    </div>
  );
}

function ScoreLabel({ motionValue, color, size }: { motionValue: MotionValue<number>; color: string; size: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    return motionValue.on('change', (v: number) => {
      if (ref.current) ref.current.textContent = Math.round(v).toString();
    });
  }, [motionValue]);
  return (
    <span ref={ref} className="font-bold tabular-nums" style={{ fontSize: size * 0.22, color }}>
      0
    </span>
  );
}
