'use client';

import React, { useId } from 'react';
import { cn } from '@/lib/utils';

interface HandDrawnUnderlineProps {
  children: React.ReactNode;
  className?: string;
  strokeClassName?: string;
}

/**
 * Wraps key heading words with a subtle, hand-drawn amber-orange SVG sweep underline
 * tuned to the IDL Education logo yellow without shifting heading height or line-height.
 */
export function HandDrawnUnderline({
  children,
  className,
  strokeClassName,
}: HandDrawnUnderlineProps) {
  const gradientId = useId();

  return (
    <span className={cn('relative inline-block', className)}>
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 160 14"
        fill="none"
        preserveAspectRatio="none"
        className={cn(
          'pointer-events-none absolute -bottom-[5px] sm:-bottom-[6px] md:-bottom-[7px] left-0 w-full h-[7px] sm:h-[9px] md:h-[10px] overflow-visible',
          strokeClassName
        )}
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="50%" stopColor="#FF9800" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>
        </defs>
        <path
          d="M 1.5 5.2 Q 82 1.8, 158 5.4 Q 90 5.8, 25 9.2 Q 82 7.8, 134 11.8"
          stroke={`url(#${gradientId})`}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
