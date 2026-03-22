'use client';

import { ReactElement } from 'react';
import { AccountType } from '@/lib/types';

// Emoji labels for dynamically-added source types
const SOURCE_EMOJIS: Record<string, string> = {
  github: '🐙',
  notion: '📝',
  outlook: '📧',
  onedrive: '☁️',
  'aws-s3': '🪣',
  gcs: '🗄️',
  figma: '🎨',
  confluence: '📖',
  jira: '🎯',
  box: '📦',
};

interface AccountIconProps {
  type: AccountType;
  size?: number;
  className?: string;
}

export default function AccountIcon({ type, size = 28, className = '' }: AccountIconProps) {
  const icons: Record<string, ReactElement> = {
    gmail: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <path d="M20 4H4C2.9 4 2 4.9 2 6v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2z" fill="#EA4335" opacity="0.15" />
        <path d="M20 4H4L12 13l8-9z" fill="#EA4335" />
        <path d="M4 4L2 6v12l6-6-4-8z" fill="#C62828" />
        <path d="M20 4l2 2v12l-6-6 4-8z" fill="#C62828" />
        <path d="M8 12l-6 6h16l-6-6-2 2-2-2z" fill="#EA4335" opacity="0.6" />
      </svg>
    ),
    drive: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <path d="M8.5 2L1 14h7l7.5-12H8.5z" fill="#0F9D58" opacity="0.9" />
        <path d="M15.5 2L23 14h-7l-7.5-12H15.5z" fill="#4285F4" opacity="0.9" />
        <path d="M1 14l3.5 6h15L23 14H1z" fill="#FBBC04" opacity="0.9" />
      </svg>
    ),
    dropbox: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <path d="M12 6.5L6 10l6 3.5 6-3.5L12 6.5z" fill="#0061FF" opacity="0.9" />
        <path d="M6 10l6 3.5v4L6 14v-4z" fill="#0061FF" />
        <path d="M12 13.5l6-3.5v4l-6 3.5v-4z" fill="#0061FF" opacity="0.8" />
        <path d="M6 3L12 6.5 6 10 0 6.5 6 3z" fill="#0061FF" opacity="0.6" />
        <path d="M18 3l6 3.5L18 10l-6-3.5L18 3z" fill="#0061FF" opacity="0.6" />
      </svg>
    ),
    slack: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <rect x="3" y="10" width="4" height="4" rx="1" fill="#E01E5A" />
        <rect x="3" y="3" width="4" height="5" rx="1" fill="#E01E5A" opacity="0.6" />
        <rect x="10" y="3" width="4" height="4" rx="1" fill="#36C5F0" />
        <rect x="17" y="3" width="4" height="4" rx="1" fill="#36C5F0" opacity="0.6" />
        <rect x="10" y="10" width="4" height="4" rx="1" fill="#2EB67D" />
        <rect x="10" y="17" width="4" height="4" rx="1" fill="#2EB67D" opacity="0.6" />
        <rect x="17" y="10" width="4" height="4" rx="1" fill="#ECB22E" />
        <rect x="3" y="17" width="5" height="4" rx="1" fill="#ECB22E" opacity="0.6" />
      </svg>
    ),
    icloud: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
        <path
          d="M18.5 10a4.5 4.5 0 00-4.3-4.5A5.5 5.5 0 003.5 10.5 3.5 3.5 0 005 17h14a3 3 0 00.5-5.97A4.5 4.5 0 0018.5 10z"
          fill="#3693F3"
          opacity="0.9"
        />
        <path
          d="M18.5 10a4.5 4.5 0 00-4.3-4.5A5.5 5.5 0 003.5 10.5 3.5 3.5 0 005 17h14a3 3 0 00.5-5.97A4.5 4.5 0 0018.5 10z"
          stroke="#3693F3"
          strokeWidth="0.5"
          fill="none"
        />
      </svg>
    ),
  };

  if (icons[type]) return icons[type];

  // Fallback: render emoji for dynamically-added sources
  const emoji = SOURCE_EMOJIS[type] || '📁';
  return (
    <span className={className} style={{ fontSize: size * 0.7, lineHeight: 1, display: 'inline-block', width: size, height: size, textAlign: 'center', paddingTop: size * 0.15 }}>
      {emoji}
    </span>
  );
}
