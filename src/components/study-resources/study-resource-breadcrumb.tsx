'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export interface StudyResourceBreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

interface StudyResourceBreadcrumbProps {
  items: StudyResourceBreadcrumbItem[];
  rightAction?: React.ReactNode;
  className?: string;
  lastItemClassName?: string;
}

/**
 * Shared breadcrumb bar for all Study Resources pages (Notes, NCERT Solutions, PYQ, Readers).
 */
export function StudyResourceBreadcrumb({
  items,
  rightAction,
  className,
  lastItemClassName,
}: StudyResourceBreadcrumbProps) {
  return (
    <div className={cn('flex items-center justify-between gap-3 min-h-[30px] w-full min-w-0', className)}>
      <nav
        aria-label="Breadcrumbs"
        className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <ol className="flex items-center flex-nowrap whitespace-nowrap gap-1.5 text-[12px] sm:text-[12.5px] text-[#64748B] dark:text-slate-400 py-0.5">
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            const linkClass =
              'hover:text-[#0F244D] dark:hover:text-white transition-colors font-medium cursor-pointer shrink-0';

            return (
              <li
                key={`${item.label}-${idx}`}
                className="flex items-center gap-1.5 shrink-0"
              >
                {isLast ? (
                  <span
                    className={cn(
                      'font-semibold text-[#0F244D] dark:text-white',
                      lastItemClassName
                    )}
                  >
                    {item.label}
                  </span>
                ) : item.onClick ? (
                  <button
                    type="button"
                    onClick={item.onClick}
                    className={linkClass}
                  >
                    {item.label}
                  </button>
                ) : item.href ? (
                  <Link href={item.href} className={linkClass}>
                    {item.label}
                  </Link>
                ) : (
                  <span className="font-medium">{item.label}</span>
                )}

                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="text-[#94A3B8] font-normal select-none"
                  >
                    &rsaquo;
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {rightAction}
    </div>
  );
}
