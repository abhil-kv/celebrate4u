'use client';

// EnvelopeReveal — animated envelope that opens to reveal the invitation.
// Skippable: pressing "Skip" or waiting 3 s auto-advances to the revealed state.

import { useEffect, useState } from 'react';
import { useInviteLocale } from './InviteLocaleProvider';

interface EnvelopeRevealProps {
  /** Called when the reveal is done (either animated or skipped). */
  onDone: () => void;
}

export function EnvelopeReveal({ onDone }: EnvelopeRevealProps) {
  const { s } = useInviteLocale();
  const [phase, setPhase] = useState<'closed' | 'opening' | 'done'>('closed');

  // Auto-open after 600 ms so users on slow connections see something first.
  useEffect(() => {
    const t = setTimeout(() => setPhase('opening'), 600);
    return () => clearTimeout(t);
  }, []);

  // After the CSS transition ends (about 1.2 s) call onDone.
  useEffect(() => {
    if (phase !== 'opening') return;
    const t = setTimeout(onDone, 1200);
    return () => clearTimeout(t);
  }, [phase, onDone]);

  return (
    <div
      role="presentation"
      aria-label={s.opening}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white dark:bg-gray-950"
    >
      {/* Envelope SVG */}
      <div
        className={`relative select-none transition-all duration-1000 ease-in-out ${
          phase === 'opening' ? 'scale-125 opacity-0' : 'scale-100 opacity-100'
        }`}
        aria-hidden="true"
      >
        <svg
          width="160"
          height="120"
          viewBox="0 0 160 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Envelope body */}
          <rect x="4" y="30" width="152" height="86" rx="6" fill="#a855f7" />
          {/* Envelope flap (open when phase === 'opening') */}
          <path
            d="M4 30 L80 70 L156 30 Z"
            fill="#9333ea"
            className={`transition-all duration-700 origin-top ease-in-out ${
              phase === 'opening' ? '-translate-y-10 rotate-180 opacity-0' : ''
            }`}
            style={{ transformOrigin: '80px 30px' }}
          />
          {/* Wax seal */}
          <circle cx="80" cy="72" r="14" fill="#7c3aed" />
          <text
            x="80"
            y="77"
            textAnchor="middle"
            fontSize="14"
            fill="white"
            fontFamily="serif"
          >
            🎉
          </text>
        </svg>
      </div>

      <p className="mt-6 text-sm text-gray-500 dark:text-gray-400 animate-pulse">
        {s.opening}
      </p>

      <button
        type="button"
        onClick={onDone}
        className="mt-4 rounded-full border border-gray-300 px-4 py-1.5 text-xs text-gray-600 hover:border-gray-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 dark:border-gray-700 dark:text-gray-400"
      >
        {s.skip}
      </button>
    </div>
  );
}
